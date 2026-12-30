from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.core.config import Settings
from app.db.repository import InMemoryWorkspaceRepository
from app.db.session import asyncpg_connect_args
from app.main import create_app

BACKEND_DIR = Path(__file__).resolve().parent.parent


def make_settings(environment: str, database_url: str = "") -> Settings:
    return Settings(
        environment=environment,
        database_url=database_url,
        supabase_jwt_secret="test-secret",
        allowed_origins="http://testserver",
    )


class UnavailableRepository(InMemoryWorkspaceRepository):
    async def ping(self) -> None:
        raise RuntimeError("database unavailable")


@pytest.mark.parametrize(
    "environment", ["staging", "production", "Production", " STAGING "]
)
def test_deployed_environments_require_database_url(environment: str) -> None:
    with pytest.raises(RuntimeError, match="DATABASE_URL is required"):
        create_app(settings=make_settings(environment))


def test_whitespace_database_url_counts_as_missing() -> None:
    with pytest.raises(RuntimeError, match="DATABASE_URL is required"):
        create_app(settings=make_settings("production", database_url="   "))


@pytest.mark.parametrize("environment", ["local", "test", "development"])
def test_non_deployed_environments_start_with_in_memory_repository(
    environment: str,
) -> None:
    client = TestClient(create_app(settings=make_settings(environment)))
    assert client.get("/health").status_code == 200
    ready = client.get("/ready")
    assert ready.status_code == 200
    assert ready.json() == {"ready": True, "database": "ok"}


def test_explicit_repository_satisfies_production_startup() -> None:
    app = create_app(
        settings=make_settings("production"),
        repository=InMemoryWorkspaceRepository(),
    )
    client = TestClient(app)
    assert client.get("/ready").status_code == 200


def test_ready_returns_503_when_database_unavailable() -> None:
    app = create_app(
        settings=make_settings("test"),
        repository=UnavailableRepository(),
    )
    client = TestClient(app)
    assert client.get("/health").status_code == 200
    ready = client.get("/ready")
    assert ready.status_code == 503
    assert ready.json() == {"ready": False, "database": "unavailable"}


def test_asyncpg_statement_cache_disabled_only_for_transaction_pooler() -> None:
    transaction_url = "postgresql+asyncpg://user:pass@db.example.test:6543/postgres"
    session_url = "postgresql+asyncpg://user:pass@db.example.test:5432/postgres"
    no_port_url = "postgresql+asyncpg://user:pass@db.example.test/postgres"
    assert asyncpg_connect_args(transaction_url) == {"statement_cache_size": 0}
    assert asyncpg_connect_args(session_url) == {}
    assert asyncpg_connect_args(no_port_url) == {}


def test_dockerfile_declares_port_binding_and_non_root_user() -> None:
    text = (BACKEND_DIR / "Dockerfile").read_text(encoding="utf-8")
    assert "FROM python:3.12" in text
    assert "uvicorn app.main:app" in text
    assert "${PORT" in text
    assert "\nUSER " in text


def test_dockerignore_excludes_local_env_files() -> None:
    lines = (BACKEND_DIR / ".dockerignore").read_text(encoding="utf-8").splitlines()
    assert ".env" in lines
