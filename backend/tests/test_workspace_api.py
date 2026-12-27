from __future__ import annotations

import os
import sys
from collections.abc import Iterator
from datetime import datetime, timedelta, timezone
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.core.config import Settings
from app.core.security import AuthenticatedUser
from app.db.repository import InMemoryWorkspaceRepository
from app.main import create_app


USER_A = uuid4()
USER_B = uuid4()


def make_client() -> TestClient:
    settings = Settings(
        environment="test",
        supabase_jwt_secret="test-secret",
        allowed_origins="http://testserver",
    )
    repository = InMemoryWorkspaceRepository()
    app = create_app(settings=settings, repository=repository)

    def verifier(authorization: str) -> AuthenticatedUser | None:
        if not authorization.startswith("Bearer "):
            return None
        token = authorization.removeprefix("Bearer ").strip()
        mapping = {
            "token-a": AuthenticatedUser(id=str(USER_A), email="a@example.test"),
            "token-b": AuthenticatedUser(id=str(USER_B), email="b@example.test"),
        }
        return mapping.get(token)

    app.state.auth_verifier = verifier
    return TestClient(app, raise_server_exceptions=False)


def headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def workspace_id(client: TestClient, token: str) -> str:
    response = client.get("/api/v1/me", headers=headers(token))
    assert response.status_code == 200, response.text
    workspace = response.json()["data"]["workspace_id"]
    assert workspace
    return str(workspace)


def create_post(client: TestClient, token: str, wid: str) -> dict:
    payload = {
        "workflow": "create_for_me",
        "title": "Launch note",
        "original_text": "Original launch text",
        "versions": [
            {"platform": "x", "content_text": "Original launch text"},
            {"platform": "linkedin", "content_text": "Original launch text"},
        ],
    }
    response = client.post(
        f"/api/v1/workspaces/{wid}/posts", headers=headers(token), json=payload
    )
    assert response.status_code == 201, response.text
    return response.json()["data"]


def test_health_and_ready() -> None:
    client = make_client()
    assert client.get("/health").status_code == 200
    ready = client.get("/ready")
    assert ready.status_code == 200
    assert ready.json()["ready"] is True


def test_unauthenticated_protected_routes_return_401() -> None:
    client = make_client()
    wid = str(uuid4())
    paths = [
        "/api/v1/me",
        f"/api/v1/workspaces/{wid}/posts",
        f"/api/v1/workspaces/{wid}/campaigns",
        f"/api/v1/workspaces/{wid}/persona",
        f"/api/v1/workspaces/{wid}/persona/memories",
        f"/api/v1/workspaces/{wid}/learning/consent",
        f"/api/v1/workspaces/{wid}/brand-profile",
        f"/api/v1/workspaces/{wid}/media",
        f"/api/v1/workspaces/{wid}/connections",
        f"/api/v1/workspaces/{wid}/notifications",
        f"/api/v1/workspaces/{wid}/export",
    ]
    for path in paths:
        response = client.get(path)
        assert response.status_code == 401, path
        assert response.json()["error"]["code"] == "UNAUTHORIZED"


def test_cross_workspace_isolation() -> None:
    client = make_client()
    wid_a = workspace_id(client, "token-a")
    wid_b = workspace_id(client, "token-b")
    post = create_post(client, "token-a", wid_a)

    attempts = [
        ("GET", f"/api/v1/workspaces/{wid_a}/posts/{post['id']}", None),
        ("PATCH", f"/api/v1/workspaces/{wid_a}/posts/{post['id']}", {"title": "Hijacked"}),
        ("DELETE", f"/api/v1/workspaces/{wid_a}/posts/{post['id']}", None),
        ("GET", f"/api/v1/workspaces/{wid_a}/export", None),
        (
            "POST",
            f"/api/v1/workspaces/{wid_a}/posts/{post['id']}/versions/x/approve",
            {},
        ),
        ("GET", f"/api/v1/workspaces/{wid_a}/persona/memories", None),
        ("GET", f"/api/v1/workspaces/{wid_a}/notifications", None),
        ("GET", f"/api/v1/workspaces/{wid_a}/media", None),
        ("GET", f"/api/v1/workspaces/{wid_b}/posts/{post['id']}", None),
    ]
    for method, path, body in attempts:
        response = client.request(method, path, headers=headers("token-b"), json=body)
        assert response.status_code in {403, 404}, (method, path, response.text)

    still_there = client.get(
        f"/api/v1/workspaces/{wid_a}/posts/{post['id']}", headers=headers("token-a")
    )
    assert still_there.status_code == 200
    assert still_there.json()["data"]["title"] == "Launch note"


def test_per_version_approval_and_edit_invalidation() -> None:
    client = make_client()
    wid = workspace_id(client, "token-a")
    post = create_post(client, "token-a", wid)

    approve = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post['id']}/versions/x/approve",
        headers=headers("token-a"),
        json={},
    )
    assert approve.status_code == 200, approve.text
    assert approve.json()["data"]["approved_text_snapshot"] == "Original launch text"

    fetched = client.get(
        f"/api/v1/workspaces/{wid}/posts/{post['id']}", headers=headers("token-a")
    ).json()["data"]
    by_platform = {v["platform"]: v for v in fetched["versions"]}
    assert by_platform["x"]["approved_at"] is not None
    assert by_platform["linkedin"]["approved_at"] is None

    edited = client.patch(
        f"/api/v1/workspaces/{wid}/posts/{post['id']}",
        headers=headers("token-a"),
        json={
            "versions": [
                {"platform": "x", "content_text": "Edited launch text"},
                {"platform": "linkedin", "content_text": "Original launch text"},
            ]
        },
    )
    assert edited.status_code == 200, edited.text
    by_platform = {v["platform"]: v for v in edited.json()["data"]["versions"]}
    assert by_platform["x"]["approved_at"] is None
    assert by_platform["x"]["approved_text_snapshot"] is None
    assert by_platform["x"]["status"] == "draft"


def test_schedule_requires_current_approval_and_future_time() -> None:
    client = make_client()
    wid = workspace_id(client, "token-a")
    post = create_post(client, "token-a", wid)
    future = (datetime.now(timezone.utc) + timedelta(days=1)).isoformat()

    rejected = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post['id']}/versions/x/schedule",
        headers=headers("token-a"),
        json={"scheduled_for": future},
    )
    assert rejected.status_code == 409
    assert rejected.json()["error"]["code"] == "VERSION_NOT_APPROVED"

    assert (
        client.post(
            f"/api/v1/workspaces/{wid}/posts/{post['id']}/versions/x/approve",
            headers=headers("token-a"),
            json={},
        ).status_code
        == 200
    )
    past = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    past_response = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post['id']}/versions/x/schedule",
        headers=headers("token-a"),
        json={"scheduled_for": past},
    )
    assert past_response.status_code == 400

    scheduled = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post['id']}/versions/x/schedule",
        headers=headers("token-a"),
        json={"scheduled_for": future},
    )
    assert scheduled.status_code == 200, scheduled.text
    assert scheduled.json()["data"]["status"] == "scheduled"


def test_persona_reset_preserves_posts_brand_and_media() -> None:
    client = make_client()
    wid = workspace_id(client, "token-a")
    post = create_post(client, "token-a", wid)

    memory_response = client.post(
        f"/api/v1/workspaces/{wid}/persona/memories",
        headers=headers("token-a"),
        json={
            "category": "Writing Style",
            "text": "Prefer short sentences.",
            "source": "user_added",
            "confidence": "Confirmed",
        },
    )
    assert memory_response.status_code == 201, memory_response.text
    client.patch(
        f"/api/v1/workspaces/{wid}/brand-profile",
        headers=headers("token-a"),
        json={"brand_name": "Studio"},
    )
    media_response = client.post(
        f"/api/v1/workspaces/{wid}/media",
        headers=headers("token-a"),
        json={
            "original_filename": "cover.png",
            "kind": "image",
            "mime_type": "image/png",
            "size_bytes": 1024,
        },
    )
    assert media_response.status_code == 201, media_response.text

    client.patch(
        f"/api/v1/workspaces/{wid}/persona",
        headers=headers("token-a"),
        json={"tone_style": "Calm"},
    )
    reset = client.post(
        f"/api/v1/workspaces/{wid}/persona/reset",
        headers=headers("token-a"),
        json={},
    )
    assert reset.status_code == 200, reset.text

    memories = client.get(
        f"/api/v1/workspaces/{wid}/persona/memories", headers=headers("token-a")
    ).json()["data"]
    assert memories == []
    persona = client.get(
        f"/api/v1/workspaces/{wid}/persona", headers=headers("token-a")
    ).json()["data"]
    assert persona["tone_style"] == ""

    posts = client.get(
        f"/api/v1/workspaces/{wid}/posts", headers=headers("token-a")
    ).json()["data"]
    assert len(posts) == 1 and posts[0]["id"] == post["id"]
    brand = client.get(
        f"/api/v1/workspaces/{wid}/brand-profile", headers=headers("token-a")
    ).json()["data"]
    assert brand["brand_name"] == "Studio"
    media = client.get(
        f"/api/v1/workspaces/{wid}/media", headers=headers("token-a")
    ).json()["data"]
    assert len(media) == 1


def test_learning_consent_independence() -> None:
    client = make_client()
    wid = workspace_id(client, "token-a")

    initial = client.get(
        f"/api/v1/workspaces/{wid}/learning/consent", headers=headers("token-a")
    ).json()["data"]
    assert initial["personal_learning"] is False
    assert initial["collective_learning"] is False

    updated = client.patch(
        f"/api/v1/workspaces/{wid}/learning/consent",
        headers=headers("token-a"),
        json={"personal_learning": True},
    ).json()["data"]
    assert updated["personal_learning"] is True
    assert updated["collective_learning"] is False

    updated = client.patch(
        f"/api/v1/workspaces/{wid}/learning/consent",
        headers=headers("token-a"),
        json={"collective_learning": True},
    ).json()["data"]
    assert updated["personal_learning"] is True
    assert updated["collective_learning"] is True

    updated = client.patch(
        f"/api/v1/workspaces/{wid}/learning/consent",
        headers=headers("token-a"),
        json={"personal_learning": False},
    ).json()["data"]
    assert updated["personal_learning"] is False
    assert updated["collective_learning"] is True
