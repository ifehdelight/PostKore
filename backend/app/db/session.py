from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any
from urllib.parse import urlsplit

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import Settings


def asyncpg_connect_args(database_url: str) -> dict[str, Any]:
    """Return asyncpg connect args for the given database URL.

    Supabase transaction pooling (port 6543) does not support prepared
    statements, so disable the asyncpg statement cache for those URLs.
    Session pooling (port 5432) supports prepared statements and keeps
    the cache enabled.
    """
    try:
        port = urlsplit(database_url).port
    except ValueError:
        return {}
    if port == 6543:
        return {"statement_cache_size": 0}
    return {}


def make_engine(database_url: str) -> Any:
    return create_async_engine(
        database_url,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=10,
        pool_recycle=1800,
        pool_timeout=30,
        pool_pre_ping_timeout=10,
        connect_args=asyncpg_connect_args(database_url),
        future=True,
    )


def make_session_factory(engine: Any) -> async_sessionmaker[AsyncSession]:
    return async_sessionmaker(engine, expire_on_commit=False)


@asynccontextmanager
async def session_scope(factory: async_sessionmaker[AsyncSession]) -> AsyncIterator[AsyncSession]:
    async with factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


def normalize_database_url(settings: Settings) -> str:
    url = settings.database_url.strip()
    if url.startswith("postgres://"):
        return "postgresql+asyncpg://" + url.removeprefix("postgres://")
    if url.startswith("postgresql://"):
        return "postgresql+asyncpg://" + url.removeprefix("postgresql://")
    return url
