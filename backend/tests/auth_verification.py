from __future__ import annotations

import asyncio
import json
import os
import re
import secrets
import sys
from enum import StrEnum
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


class CheckStatus(StrEnum):
    PASS = "PASS"
    FAIL = "FAIL"
    BLOCKED = "BLOCKED"
    NOT_TESTED = "NOT TESTED"
    NOT_IMPLEMENTED = "NOT IMPLEMENTED"


def env(name: str, default: str = "") -> str:
    return os.environ.get(name, default).strip()


def check(name: str, status: CheckStatus, detail: str = "") -> None:
    suffix = f" | {detail}" if detail else ""
    print(f"{status.value}: {name}{suffix}")


_SAFE_CODE = re.compile(r"^[A-Za-z0-9_.-]{1,80}$")
_SAFE_MESSAGE = re.compile(r"^[A-Za-z0-9 .,;:()'\"_\-]{1,240}$")


def safe_error_fields(body: Any, response: httpx.Response) -> dict[str, Any]:
    """Extract only non-sensitive diagnostic fields from an Auth response."""

    def safe_text(value: Any) -> str | None:
        if not isinstance(value, str) or not value.strip():
            return None
        candidate = value.strip()
        # Never reflect credentials or tokens, even if a provider echoes them.
        lowered = candidate.lower()
        if any(
            marker in lowered
            for marker in (
                "bearer ",
                "access_token",
                "refresh_token",
                "password",
                "sb_publishable_",
                "sb_secret_",
                "eyj",
            )
        ):
            return None
        return candidate if _SAFE_MESSAGE.fullmatch(candidate) else "message omitted"

    code_value: Any = None
    message_value: Any = None
    if isinstance(body, dict):
        code_value = body.get("code") or body.get("error_code") or body.get("error")
        message_value = (
            body.get("message")
            or body.get("msg")
            or body.get("error_description")
            or body.get("detail")
        )
        if isinstance(code_value, dict):
            code_value = code_value.get("code") or code_value.get("message")
        if isinstance(message_value, dict):
            message_value = message_value.get("message")

    code = safe_text(code_value) if isinstance(code_value, str) else None
    if code is not None and not _SAFE_CODE.fullmatch(code):
        code = "code omitted"
    message = safe_text(message_value)

    retry_after = response.headers.get("Retry-After")
    if retry_after is not None:
        retry_after = retry_after.strip()
        if not re.fullmatch(r"\d{1,8}", retry_after):
            # HTTP-date is safe to report only as present, not its raw value.
            retry_after = "present-http-date"

    return {
        "status": response.status_code,
        "code": code,
        "message": message,
        "retry_after": retry_after,
        "retry_after_present": retry_after is not None,
    }


def format_error_context(label: str, fields: dict[str, Any]) -> str:
    parts = [f"{label}_status={fields['status']}"]
    if fields.get("code"):
        parts.append(f"{label}_code={fields['code']}")
    if fields.get("message"):
        parts.append(f"{label}_message={fields['message']!r}")
    parts.append(f"{label}_retry_after_present={str(fields['retry_after_present']).lower()}")
    if fields.get("retry_after") is not None:
        parts.append(f"{label}_retry_after={fields['retry_after']}")
    return " ".join(parts)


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

    results: dict[str, CheckStatus] = {}
    cleanup_ok = False
    request_counts = {"signup": 0, "login": 0, "refresh": 0, "logout": 0}

    def mark_remaining(status: CheckStatus, keys: list[str]) -> None:
        for key in keys:
            results.setdefault(key, status)

    try:
        check(
            "publishable key configured",
            CheckStatus.PASS if publishable_key else CheckStatus.BLOCKED,
        )
        if not publishable_key:
            results["signup"] = CheckStatus.BLOCKED
            mark_remaining(
                CheckStatus.NOT_TESTED,
                [
                    "login",
                    "jwt_validation",
                    "invalid_jwt_rejected",
                    "protected_api",
                    "rls_isolation",
                    "refresh",
                    "logout",
                ],
            )
            raise RuntimeError("auth-users-not-ready")

        headers = {"apikey": publishable_key, "Content-Type": "application/json"}
        downstream = [
            "login",
            "jwt_validation",
            "invalid_jwt_rejected",
            "protected_api",
            "rls_isolation",
            "refresh",
            "logout",
        ]

        async with httpx.AsyncClient(timeout=30, follow_redirects=False) as client:
            # Signup: exactly one request per disposable user. No retries.
            signup_ok = True
            blocked_by_rate_limit = False
            for user in users:
                request_counts["signup"] += 1
                response = await client.post(
                    f"{supabase_url}/auth/v1/signup",
                    headers=headers,
                    json={"email": user["email"], "password": user["password"]},
                )
                body = response.json() if response.content else {}
                if response.status_code == 429:
                    blocked_by_rate_limit = True
                if response.status_code not in {200, 201}:
                    signup_ok = False
                    fields = safe_error_fields(body, response)
                    print(format_error_context(f"signup_{user['label']}", fields))
                    continue
                user_id = body.get("id") or (body.get("user") or {}).get("id")
                session = body.get("session") or {}
                if user_id:
                    user["id"] = str(user_id)
                if session.get("access_token"):
                    user["access_token"] = session["access_token"]
                    user["refresh_token"] = session.get("refresh_token")
                if not user_id:
                    signup_ok = False

            if blocked_by_rate_limit:
                results["signup"] = CheckStatus.BLOCKED
                check(
                    "user signup",
                    CheckStatus.BLOCKED,
                    "HTTP 429; see sanitized diagnostics above",
                )
                mark_remaining(CheckStatus.NOT_TESTED, downstream)
                raise RuntimeError("auth-users-not-ready")

            results["signup"] = CheckStatus.PASS if signup_ok else CheckStatus.FAIL
            check(
                "user signup",
                results["signup"],
            )

            # Login: exactly one password-grant attempt per user that does not
            # already have a session from signup. No retries.
            login_ok = True
            login_blocked = False
            for user in users:
                if user["id"] and user["access_token"]:
                    continue
                request_counts["login"] += 1
                response = await client.post(
                    f"{supabase_url}/auth/v1/token?grant_type=password",
                    headers=headers,
                    json={"email": user["email"], "password": user["password"]},
                )
                body = response.json() if response.content else {}
                if response.status_code == 429:
                    login_blocked = True
                session_user = body.get("user") or {}
                if response.status_code == 200 and body.get("access_token"):
                    user["access_token"] = body["access_token"]
                    user["refresh_token"] = body.get("refresh_token")
                    if session_user.get("id"):
                        user["id"] = str(session_user["id"])
                else:
                    login_ok = False
                    fields = safe_error_fields(body, response)
                    print(format_error_context(f"login_{user['label']}", fields))

            all_tokens = all(
                u["id"] and u["access_token"] and u["refresh_token"] for u in users
            )
            if login_blocked:
                results["login"] = CheckStatus.BLOCKED
                check(
                    "user login and access token issuance",
                    CheckStatus.BLOCKED,
                    "Supabase Auth returned HTTP 429; see sanitized diagnostics above",
                )
                mark_remaining(
                    CheckStatus.NOT_TESTED,
                    [
                        "jwt_validation",
                        "invalid_jwt_rejected",
                        "protected_api",
                        "rls_isolation",
                        "refresh",
                        "logout",
                    ],
                )
                raise RuntimeError("auth-users-not-ready")

            results["login"] = (
                CheckStatus.PASS if login_ok and all_tokens else CheckStatus.FAIL
            )
            check(
                "user login and access token issuance",
                results["login"],
                "email confirmation state determines whether signup itself returns a session",
            )

            if not all(u["id"] and u["access_token"] for u in users):
                mark_remaining(
                    CheckStatus.NOT_TESTED,
                    [
                        "jwt_validation",
                        "invalid_jwt_rejected",
                        "protected_api",
                        "rls_isolation",
                        "refresh",
                        "logout",
                    ],
                )
                raise RuntimeError("auth-users-not-ready")

            jwt_ok = True
            for user in users:
                try:
                    verified = verify_supabase_token(str(user["access_token"]), settings)
                    if verified.id != user["id"]:
                        jwt_ok = False
                except Exception:
                    jwt_ok = False
            results["jwt_validation"] = (
                CheckStatus.PASS if jwt_ok else CheckStatus.FAIL
            )
            check("backend JWT validation", results["jwt_validation"])

            try:
                verify_supabase_token("invalid.token.value", settings)
                invalid_rejected = False
            except Exception:
                invalid_rejected = True
            results["invalid_jwt_rejected"] = (
                CheckStatus.PASS if invalid_rejected else CheckStatus.FAIL
            )
            check("invalid JWT rejected", results["invalid_jwt_rejected"])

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

            results["protected_api"] = (
                CheckStatus.PASS if protected_ok and post_id is not None else CheckStatus.FAIL
            )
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
                        text("select set_config('request.jwt.claims', :claims, true)"),
                        {
                            "claims": json.dumps(
                                {"sub": str(users[0]["id"]), "role": "authenticated"}
                            )
                        },
                    )
                    await connection.execute(text("set local role authenticated"))
                    visible_a = int(
                        (
                            await connection.execute(
                                text(
                                    "select count(*) from public.workspaces "
                                    "where id in (:wa, :wb)"
                                ),
                                {
                                    "wa": UUID(str(workspace_a_id)),
                                    "wb": UUID(str(workspace_b_id)),
                                },
                            )
                        ).scalar_one()
                    )
                    await connection.execute(text("reset role"))
                    await connection.execute(
                        text("select set_config('request.jwt.claims', :claims, true)"),
                        {
                            "claims": json.dumps(
                                {"sub": str(users[1]["id"]), "role": "authenticated"}
                            )
                        },
                    )
                    await connection.execute(text("set local role authenticated"))
                    visible_b = int(
                        (
                            await connection.execute(
                                text(
                                    "select count(*) from public.workspaces "
                                    "where id in (:wa, :wb)"
                                ),
                                {
                                    "wa": UUID(str(workspace_a_id)),
                                    "wb": UUID(str(workspace_b_id)),
                                },
                            )
                        ).scalar_one()
                    )
                    await connection.execute(text("reset role"))
                isolation_ok = service_isolation and visible_a == 1 and visible_b == 1
            results["rls_isolation"] = (
                CheckStatus.PASS if isolation_ok else CheckStatus.FAIL
            )
            check("RLS isolation between authenticated users", results["rls_isolation"])

            refresh_ok = False
            refresh_blocked = False
            refreshed_user = users[0]
            if refreshed_user.get("refresh_token"):
                request_counts["refresh"] += 1
                response = await client.post(
                    f"{supabase_url}/auth/v1/token?grant_type=refresh_token",
                    headers=headers,
                    json={"refresh_token": refreshed_user["refresh_token"]},
                )
                body = response.json() if response.content else {}
                if response.status_code == 429:
                    refresh_blocked = True
                    print(format_error_context("refresh", safe_error_fields(body, response)))
                elif response.status_code == 200 and body.get("access_token"):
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
                else:
                    print(format_error_context("refresh", safe_error_fields(body, response)))
            results["refresh"] = (
                CheckStatus.BLOCKED
                if refresh_blocked
                else CheckStatus.PASS
                if refresh_ok
                else CheckStatus.FAIL
            )
            check("token refresh", results["refresh"])

            if refresh_blocked:
                results["logout"] = CheckStatus.NOT_TESTED
                check("logout revokes refresh/session", results["logout"])
            else:
                logout_user = users[0]
                request_counts["logout"] += 1
                logout_response = await client.post(
                    f"{supabase_url}/auth/v1/logout",
                    headers={
                        **headers,
                        "Authorization": f"Bearer {logout_user['access_token']}",
                    },
                    json={},
                )
                if logout_response.status_code == 429:
                    body = logout_response.json() if logout_response.content else {}
                    print(format_error_context("logout", safe_error_fields(body, logout_response)))
                    results["logout"] = CheckStatus.BLOCKED
                    check("logout revokes refresh/session", results["logout"])
                else:
                    logout_accepted = logout_response.status_code in {200, 204}
                    request_counts["refresh"] += 1
                    refresh_after_logout = await client.post(
                        f"{supabase_url}/auth/v1/token?grant_type=refresh_token",
                        headers=headers,
                        json={"refresh_token": logout_user.get("refresh_token") or ""},
                    )
                    if refresh_after_logout.status_code == 429:
                        body = (
                            refresh_after_logout.json()
                            if refresh_after_logout.content
                            else {}
                        )
                        print(
                            format_error_context(
                                "refresh_after_logout",
                                safe_error_fields(body, refresh_after_logout),
                            )
                        )
                        results["logout"] = CheckStatus.BLOCKED
                    else:
                        refresh_revoked = refresh_after_logout.status_code != 200
                        results["logout"] = (
                            CheckStatus.PASS
                            if logout_accepted and refresh_revoked
                            else CheckStatus.FAIL
                        )
                    check(
                        "logout revokes refresh/session",
                        results["logout"],
                        (
                            f"logout_status={logout_response.status_code} "
                            f"refresh_after_logout_status={refresh_after_logout.status_code}"
                        ),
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
        print("auth flow stopped before token-dependent checks: users not ready or blocked")
    finally:
        user_ids = [UUID(str(u["id"])) for u in users if u.get("id")]
        workspace_ids = [
            UUID(str(u["workspace_id"])) for u in users if u.get("workspace_id")
        ]
        cleanup_ok = await cleanup(engine, user_ids, workspace_ids)
        check(
            "temporary users/sessions/workspace cleanup",
            CheckStatus.PASS if cleanup_ok else CheckStatus.FAIL,
        )
        await engine.dispose()

    print(f"signup_requests_made: {request_counts['signup']}")
    print(f"login_requests_made: {request_counts['login']}")
    print(f"refresh_requests_made: {request_counts['refresh']}")
    print(f"logout_requests_made: {request_counts['logout']}")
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
        print(f"{key}: {results.get(key, CheckStatus.NOT_TESTED).value}")
    print(f"cleanup: {'PASS' if cleanup_ok else 'FAIL'}")
    all_passed = cleanup_ok and all(
        results.get(key) == CheckStatus.PASS
        for key in [
            "signup",
            "login",
            "jwt_validation",
            "invalid_jwt_rejected",
            "protected_api",
            "rls_isolation",
            "refresh",
            "logout",
        ]
    )
    return 0 if all_passed else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
