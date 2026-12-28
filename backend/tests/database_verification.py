from __future__ import annotations

import asyncio
import os
import sys
from uuid import UUID

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from sqlalchemy import text

from app.core.config import Settings
from app.core.security import AuthenticatedUser
from app.db.records import (
    PersonaMemoryRecord,
    PostRecord,
    PostVersionRecord,
    new_id,
)
from app.db.session import make_engine, make_session_factory, normalize_database_url
from app.db.sqlalchemy_repository import SqlAlchemyWorkspaceRepository
from app.main import create_app


USER_A = UUID("11111111-1111-4111-8111-111111111111")
USER_B = UUID("22222222-2222-4222-8222-222222222222")
WORKSPACE_A = UUID("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")
WORKSPACE_B = UUID("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb")
POST_ID = UUID("cccccccc-cccc-4ccc-8ccc-cccccccccccc")


def require_database_url() -> str:
    url = os.environ.get("DATABASE_URL", "").strip()
    if not url:
        raise SystemExit("DATABASE_URL is not configured; cannot verify backend connection.")
    return url


async def cleanup(engine: object) -> None:
    async with engine.begin() as connection:  # type: ignore[attr-defined]
        await connection.execute(
            text("delete from public.post_versions where workspace_id in (:wa, :wb)"),
            {"wa": WORKSPACE_A, "wb": WORKSPACE_B},
        )
        await connection.execute(
            text("delete from public.posts where workspace_id in (:wa, :wb)"),
            {"wa": WORKSPACE_A, "wb": WORKSPACE_B},
        )
        await connection.execute(
            text("delete from public.persona_memories where workspace_id in (:wa, :wb)"),
            {"wa": WORKSPACE_A, "wb": WORKSPACE_B},
        )
        await connection.execute(
            text("delete from public.persona_suggestions where workspace_id in (:wa, :wb)"),
            {"wa": WORKSPACE_A, "wb": WORKSPACE_B},
        )
        await connection.execute(
            text("delete from public.workspace_members where workspace_id in (:wa, :wb)"),
            {"wa": WORKSPACE_A, "wb": WORKSPACE_B},
        )
        await connection.execute(
            text("delete from public.workspaces where id in (:wa, :wb)"),
            {"wa": WORKSPACE_A, "wb": WORKSPACE_B},
        )
        await connection.execute(
            text("delete from public.profiles where id in (:a, :b)"),
            {"a": USER_A, "b": USER_B},
        )
        await connection.execute(
            text("delete from auth.users where id in (:a, :b)"),
            {"a": USER_A, "b": USER_B},
        )


async def verify() -> None:
    settings = Settings(
        database_url=require_database_url(),
        supabase_url=os.environ.get("SUPABASE_URL", ""),
        supabase_jwks_url=os.environ.get("SUPABASE_JWKS_URL", ""),
        supabase_jwt_issuer=os.environ.get("SUPABASE_JWT_ISSUER", ""),
        supabase_jwt_audience=os.environ.get("SUPABASE_JWT_AUDIENCE", "authenticated"),
        supabase_storage_bucket=os.environ.get(
            "SUPABASE_STORAGE_BUCKET", "media-assets"
        ),
        environment=os.environ.get("ENVIRONMENT", "staging"),
    )
    engine = make_engine(normalize_database_url(settings))
    print("engine_dialect: postgresql+asyncpg")

    try:
        async with engine.connect() as connection:
            row = (
                await connection.execute(
                    text(
                        "select 1 as ok, current_database() as db, "
                        "current_user::text as db_user"
                    )
                )
            ).mappings().one()
            tables = (
                await connection.execute(
                    text(
                        "select count(*) from information_schema.tables "
                        "where table_schema='public' and table_type='BASE TABLE'"
                    )
                )
            ).scalar_one()
            policies = (
                await connection.execute(
                    text("select count(*) from pg_policies where schemaname='public'")
                )
            ).scalar_one()
            bucket_public = (
                await connection.execute(
                    text("select public from storage.buckets where id='media-assets'")
                )
            ).scalar_one_or_none()
            print(f"connected: {bool(row['ok'])}")
            print(f"database: {row['db']}")
            print(f"public_tables: {tables}")
            print(f"public_policies: {policies}")
            print(f"media_bucket_public: {bucket_public}")

        # Committed fixtures are required because repository methods use their
        # own sessions. The finally block below removes only these fixed IDs.
        async with engine.begin() as connection:
            await connection.execute(
                text(
                    "insert into auth.users(id) values (:a), (:b) "
                    "on conflict (id) do nothing"
                ),
                {"a": USER_A, "b": USER_B},
            )
            await connection.execute(
                text(
                    "insert into public.profiles(id) values (:a), (:b) "
                    "on conflict (id) do nothing"
                ),
                {"a": USER_A, "b": USER_B},
            )
            await connection.execute(
                text(
                    "insert into public.workspaces(id, owner_user_id, name) "
                    "values (:wa, :a, 'Verify A'), (:wb, :b, 'Verify B') "
                    "on conflict (id) do nothing"
                ),
                {"wa": WORKSPACE_A, "wb": WORKSPACE_B, "a": USER_A, "b": USER_B},
            )
            await connection.execute(
                text(
                    "insert into public.workspace_members(workspace_id, user_id, role) "
                    "values (:wa, :a, 'owner'), (:wb, :b, 'owner') "
                    "on conflict (workspace_id, user_id) do nothing"
                ),
                {"wa": WORKSPACE_A, "wb": WORKSPACE_B, "a": USER_A, "b": USER_B},
            )
            await connection.execute(
                text(
                    "insert into public.posts(id, workspace_id, original_text) "
                    "values (:post, :wa, 'Original')"
                ),
                {"post": POST_ID, "wa": WORKSPACE_A},
            )
            await connection.execute(
                text(
                    "insert into public.post_versions(post_id, workspace_id, platform, "
                    "content_text, status, approved_at, approved_text_snapshot, "
                    "approved_by, scheduled_for) values "
                    "(:post, :wa, 'x', 'Original', 'scheduled', now(), 'Original', "
                    ":a, now() + interval '1 day')"
                ),
                {"post": POST_ID, "wa": WORKSPACE_A, "a": USER_A},
            )
            await connection.execute(
                text(
                    "update public.post_versions set content_text='Edited' "
                    "where post_id=:post"
                ),
                {"post": POST_ID},
            )
            trigger_row = (
                await connection.execute(
                    text(
                        "select status, approved_at is null as approval_cleared, "
                        "approved_text_snapshot is null as snapshot_cleared, "
                        "scheduled_for is null as schedule_cleared "
                        "from public.post_versions where post_id=:post"
                    ),
                    {"post": POST_ID},
                )
            ).mappings().one()
            print(
                "trigger: "
                f"status={trigger_row['status']} "
                f"approval_cleared={trigger_row['approval_cleared']} "
                f"snapshot_cleared={trigger_row['snapshot_cleared']} "
                f"schedule_cleared={trigger_row['schedule_cleared']}"
            )

        factory = make_session_factory(engine)
        repository = SqlAlchemyWorkspaceRepository(factory)

        workspace_a = await repository.get_workspace_for_user(WORKSPACE_A, USER_A)
        workspace_b_for_a = await repository.get_workspace_for_user(WORKSPACE_B, USER_A)
        workspace_a_for_b = await repository.get_workspace_for_user(WORKSPACE_A, USER_B)
        print(f"repository_own_workspace: {workspace_a is not None}")
        print(
            "repository_cross_workspace_denied: "
            f"{workspace_b_for_a is None and workspace_a_for_b is None}"
        )

        memory = PersonaMemoryRecord(
            id=new_id(),
            workspace_id=WORKSPACE_A,
            category="Writing Style",
            text="Backend verification memory",
            source="user_added",
            confidence="Confirmed",
        )
        created_memory = await repository.create_memory(memory)
        print(f"repository_memory_created: {created_memory.id == memory.id}")

        post = PostRecord(
            id=new_id(),
            workspace_id=WORKSPACE_A,
            title="Repository check",
            original_text="Repository original",
        )
        version = PostVersionRecord(
            id=new_id(),
            post_id=post.id,
            workspace_id=WORKSPACE_A,
            platform="linkedin",
            content_text="Repository original",
        )
        bundle = await repository.create_post(post, [version], [])
        print(f"repository_post_created: {bundle.post.id == post.id}")

        app = create_app(settings=settings, repository=repository)
        me_user = AuthenticatedUser(id=str(USER_A), email="verify@example.invalid")
        me_post = await app.state.service.get_me(me_user)
        print(f"app_factory_me_workspace: {me_post['workspace_id'] == str(WORKSPACE_A)}")
    finally:
        await cleanup(engine)
        await engine.dispose()
        print("temporary_rows_cleaned: true")


if __name__ == "__main__":
    asyncio.run(verify())
