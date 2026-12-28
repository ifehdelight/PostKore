from __future__ import annotations

import asyncio
import json
import os
import secrets
import sys
from typing import Any
from uuid import UUID

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import httpx
from sqlalchemy import text

from app.core.config import Settings
from app.core.security import AuthenticatedUser, verify_supabase_token
from app.db.session import make_engine, make_session_factory, normalize_database_url
from app.db.sqlalchemy_repository import SqlAlchemyWorkspaceRepository
from app.main import create_app
from app.schemas.api import PostCreate, PostVersionInput
from app.services.workspace_service import WorkspaceService


def env(name: str, default: str = "") -> str:
    return os.environ.get(name, default).strip()


def check(name: str, passed: bool, detail: str = "") -> None:
    status = "PASS" if passed else "FAIL"
    suffix = f" | {detail}" if detail else ""
    print(f"{status}: {name}{suffix}")


async def cleanup(engine: Any, user_ids: list[UUID], workspace_ids: list[UUID]) -> bool:
    async with engine.begin() as connection:
        for workspace_id in workspace_ids:
            await connection.execute(
                text("delete from public.post_versions where workspace_id=:workspace_id"),
                {"workspace_id": workspace_id},
            )
            await connection.execute(
                text("delete from public.posts where workspace_id=:workspace_id"),
                {"workspace_id": workspace_id},
            )
            await connection.execute(
                text("delete from public.persona_memories where workspace_id=:workspace_id"),
                {"workspace_id": workspace_id},
            )
            await connection.execute(
                text("delete from public.persona_suggestions where workspace_id=:workspace_id"),
                {"workspace_id": workspace_id},
            )
            await connection.execute(
                text("delete from public.workspace_members where workspace_id=:workspace_id"),
                {"workspace_id": workspace_id},
            )
            await connection.execute(
                text("delete from public.workspaces where id=:workspace_id"),
                {"workspace_id": workspace_id},
            )
        await connection.execute(
            text("delete from public.profiles where id = any(:ids)"),
            {"ids": [str(user_id) for user_id in user_ids]},
        )
        await connection.execute(
            text("delete from auth.users where id = any(:ids)"),
            {"ids": [str(user_id) for user_id in user_ids]},
        )
        remaining = (
            await connection.execute(
                text("select count(*) from auth.users where id = any(:ids)"),
                {"ids": [str(user_id) for user_id in user_ids]},
            )
        ).scalar_one()
        return int(remaining) == 0


async def main() -> int:
    supabase_url = env(
        "SUPABASE_URL", "https://kiwbqfsgquulnqpttvbx.supabase.co"
    ).rstrip("/")
    publishable_key = env("SUPABASE_PUBLISHABLE_KEY") or env("SUPABASE_ANON_KEY")
    jwks_url = env("SUPABASE_JWKS_URL", f"{supabase_url}/auth/v1/.well-known/jwks.json")
    issuer = env("SUPABASE_JWT_ISSUER", f"{supabase_url}/auth/v1")
    database_url = env("DATABASE_URL")

    suffix = secrets.token_urlsafe(8).replace("-", "").replace("_", "")[:12].lower()
    password = secrets.token_urlsafe(32) + "A1!"
    users: list[dict[str, Any]] = [
        {
            "label": "A",
            "email": f"verify-a-{suffix}@example.invalid",
            "password": password,
            "id": None,
            "access_token": None,
            "refresh_token": None,
            "workspace_id": None,
        },
        {
            "label": "B",
            "email": f"verify-b-{suffix}@example.invalid",
            "password": password,
            "id": None,
            "access_token": None,
            "refresh_token": None,
            "workspace_id": None,
        },
    ]

    settings = Settings(
        database_url=database_url,
        supabase_url=supabase_url,
        supabase_jwks_url=jwks_url,
        supabase_jwt_issuer=issuer,
        supabase_jwt_audience=env("SUPABASE_JWT_AUDIENCE", "authenticated"),
        supabase_storage_bucket=env("SUPABASE_STORAGE_BUCKET", "media-assets"),
        environment=env("ENVIRONMENT", "staging"),
    )
    engine = make_engine(normalize_database_url(settings))
    repository = SqlAlchemyWorkspaceRepository(make_session_factory(engine))
    service = WorkspaceService(repository)
    app = create_app(settings=settings, repository=repository)
    app.state.service = service

    results: dict[str, bool] = {}
    cleanup_ok = False

    try:
        check("publishable key configured", bool(publishable_key))
        if not publishable_key:
            results.update(
                {
                    "signup": False,
                    "login": False,
                    "jwt_validation": False,
                    "invalid_jwt_rejected": False,
                    "protected_api": False,
                    "rls_isolation": False,
                    "refresh": False,
                    "logout": False,
                }
            )
            raise RuntimeError("auth-users-not-ready")

        headers = {"apikey": publishable_key, "Content-Type": "application/json"}

        async with httpx.AsyncClient(timeout=30, follow_redirects=False) as client:
            signup_ok = True
            for user in users:
                response = await client.post(
                    f"{supabase_url}/auth/v1/signup",
                    headers=headers,
                    json={"email": user["email"], "password": user["password"]},
                )
                body = response.json() if response.content else {}
                user_id = body.get("id") or (body.get("user") or {}).get("id")
                session = body.get("session") or {}
                if user_id:
                    user["id"] = str(user_id)
                if session.get("access_token"):
                    user["access_token"] = session["access_token"]
                    user["refresh_token"] = session.get("refresh_token")
                if response.status_code not in {200, 201} or not user_id:
                    signup_ok = False
                    print(
                        f"signup_{user['label']}_status: {response.status_code} "
                        f"error_present={bool(body.get('code') or body.get('error'))}"
                    )
            results["signup"] = signup_ok
            check("user signup", signup_ok)

            login_ok = True
            for user in users:
                if user["id"] and user["access_token"]:
                    continue
                response = await client.post(
                    f"{supabase_url}/auth/v1/token?grant_type=password",
                    headers=headers,
                    json={"email": user["email"], "password": user["password"]},
                )
                body = response.json() if response.content else {}
                session_user = body.get("user") or {}
                if response.status_code == 200 and body.get("access_token"):
                    user["access_token"] = body["access_token"]
                    user["refresh_token"] = body.get("refresh_token")
                    if session_user.get("id"):
                        user["id"] = str(session_user["id"])
                else:
                    login_ok = False
                    print(
                        f"login_{user['label']}_status: {response.status_code} "
                        f"error_present={bool(body.get('error') or body.get('msg') or body.get('message'))} "
                        f"session_present={bool(body.get('access_token'))}"
                    )
            both_have_tokens = all(
                u["id"] and u["access_token"] and u["refresh_token"] for u in users
            )
            results["login"] = login_ok and both_have_tokens
            check(
                "user login and access token issuance",
                results["login"],
                "email confirmation state determines whether signup itself returns a session",
            )

            if not all(u["id"] and u["access_token"] for u in users):
                raise RuntimeError("auth-users-not-ready")

            jwt_ok = True
            for user in users:
                try:
                    verified = verify_supabase_token(str(user["access_token"]), settings)
                    if verified.id != user["id"]:
                        jwt_ok = False
                except Exception:
                    jwt_ok = False
            results["jwt_validation"] = jwt_ok
            check("backend JWT validation", jwt_ok)

            try:
                verify_supabase_token("invalid.token.value", settings)
                invalid_rejected = False
            except Exception:
                invalid_rejected = True
            results["invalid_jwt_rejected"] = invalid_rejected
            check("invalid JWT rejected", invalid_rejected)

            protected_ok = True
            post_id: UUID | None = None
            for user in users:
                auth_user = AuthenticatedUser(id=str(user["id"]), email=user["email"])
                me = await service.get_me(auth_user)
                user["workspace_id"] = me["workspace_id"]
                if not user["workspace_id"]:
                    protected_ok = False

            workspace_a_id = users[0]["workspace_id"]
            workspace_b_id = users[1]["workspace_id"]
            if workspace_a_id and workspace_b_id:
                auth_a = AuthenticatedUser(id=str(users[0]["id"]), email=users[0]["email"])
                created = await service.create_post(
                    auth_a,
                    UUID(str(workspace_a_id)),
                    PostCreate(
                        title="Auth verification post",
                        original_text="Temporary RLS verification original",
                        versions=[
                            PostVersionInput(
                                platform="x",
                                content_text="Temporary RLS verification original",
                            )
                        ],
                    ),
                )
                post_id = UUID(created["id"])
            else:
                protected_ok = False

            results["protected_api"] = protected_ok and post_id is not None
            check("authenticated protected API requests", results["protected_api"])

            isolation_ok = False
            if post_id is not None and workspace_a_id and workspace_b_id:
                auth_b = AuthenticatedUser(id=str(users[1]["id"]), email=users[1]["email"])
                try:
                    await service.get_post(auth_b, UUID(str(workspace_a_id)), post_id)
                    service_isolation = False
                except Exception:
                    service_isolation = True

                visible_a = 0
                visible_b = 0
                async with engine.begin() as connection:
                    await connection.execute(
                        text(
                            "select set_config('request.jwt.claims', :claims, true)"
                        ),
                        {"claims": json.dumps({"sub": str(users[0]["id"]), "role": "authenticated"})},
                    )
                    await connection.execute(text("set local role authenticated"))
                    visible_a = int(
                        (
                            await connection.execute(
                                text(
                                    "select count(*) from public.workspaces "
                                    "where id in (:wa, :wb)"
                                ),
                                {"wa": UUID(str(workspace_a_id)), "wb": UUID(str(workspace_b_id))},
                            )
                        ).scalar_one()
                    )
                    await connection.execute(text("reset role"))
                    await connection.execute(
                        text(
                            "select set_config('request.jwt.claims', :claims, true)"
                        ),
                        {"claims": json.dumps({"sub": str(users[1]["id"]), "role": "authenticated"})},
                    )
                    await connection.execute(text("set local role authenticated"))
                    visible_b = int(
                        (
                            await connection.execute(
                                text(
                                    "select count(*) from public.workspaces "
                                    "where id in (:wa, :wb)"
                                ),
                                {"wa": UUID(str(workspace_a_id)), "wb": UUID(str(workspace_b_id))},
                            )
                        ).scalar_one()
                    )
                    await connection.execute(text("reset role"))
                isolation_ok = service_isolation and visible_a == 1 and visible_b == 1
            results["rls_isolation"] = isolation_ok
            check("RLS isolation between authenticated users", isolation_ok)

            refresh_ok = False
            refreshed_user = users[0]
            if refreshed_user.get("refresh_token"):
                response = await client.post(
                    f"{supabase_url}/auth/v1/token?grant_type=refresh_token",
                    headers=headers,
                    json={"refresh_token": refreshed_user["refresh_token"]},
                )
                body = response.json() if response.content else {}
                if response.status_code == 200 and body.get("access_token"):
                    refreshed_user["access_token"] = body["access_token"]
                    if body.get("refresh_token"):
                        refreshed_user["refresh_token"] = body["refresh_token"]
                    try:
                        verified = verify_supabase_token(
                            str(refreshed_user["access_token"]), settings
                        )
                        refresh_ok = verified.id == refreshed_user["id"]
                    except Exception:
                        refresh_ok = False
            results["refresh"] = refresh_ok
            check("token refresh", refresh_ok)

            logout_user = users[0]
            logout_response = await client.post(
                f"{supabase_url}/auth/v1/logout",
                headers={
                    **headers,
                    "Authorization": f"Bearer {logout_user['access_token']}",
                },
                json={},
            )
            logout_accepted = logout_response.status_code in {200, 204}
            refresh_after_logout = await client.post(
                f"{supabase_url}/auth/v1/token?grant_type=refresh_token",
                headers=headers,
                json={"refresh_token": logout_user.get("refresh_token") or ""},
            )
            refresh_revoked = refresh_after_logout.status_code != 200
            results["logout"] = logout_accepted and refresh_revoked
            check(
                "logout revokes refresh/session",
                results["logout"],
                f"logout_status={logout_response.status_code} refresh_after_logout_status={refresh_after_logout.status_code}",
            )

            access_still_valid: bool | None = None
            try:
                verify_supabase_token(str(logout_user["access_token"]), settings)
                access_still_valid = True
            except Exception:
                access_still_valid = False
            print(f"access_token_after_logout_still_valid: {access_still_valid}")

    except RuntimeError as exc:
        if str(exc) != "auth-users-not-ready":
            raise
        print("auth flow stopped before token-dependent checks: users not ready")
    finally:
        user_ids = [UUID(str(u["id"])) for u in users if u.get("id")]
        workspace_ids = [
            UUID(str(u["workspace_id"])) for u in users if u.get("workspace_id")
        ]
        cleanup_ok = await cleanup(engine, user_ids, workspace_ids)
        check("temporary users/sessions/workspace cleanup", cleanup_ok)
        await engine.dispose()

    print("summary:")
    for key in [
        "signup",
        "login",
        "jwt_validation",
        "invalid_jwt_rejected",
        "protected_api",
        "rls_isolation",
        "refresh",
        "logout",
    ]:
        print(f"{key}: {'PASS' if results.get(key) else 'FAIL'}")
    print(f"cleanup: {'PASS' if cleanup_ok else 'FAIL'}")
    return 0 if cleanup_ok and all(results.values()) else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
