from __future__ import annotations

import os
import sys
from datetime import UTC, datetime, timedelta
from uuid import uuid4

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
    return str(response.json()["data"]["workspace_id"])


def create_post(client: TestClient, token: str, wid: str, **extra: object) -> dict:
    payload: dict[str, object] = {
        "title": "Launch note",
        "original_text": "Original launch text",
        "versions": [{"platform": "x", "content_text": "Original launch text"}],
    }
    payload.update(extra)
    response = client.post(
        f"/api/v1/workspaces/{wid}/posts", headers=headers(token), json=payload
    )
    assert response.status_code == 201, response.text
    return response.json()["data"]


def notification_types(client: TestClient, token: str, wid: str) -> list[str]:
    response = client.get(
        f"/api/v1/workspaces/{wid}/notifications", headers=headers(token)
    )
    assert response.status_code == 200, response.text
    return [item["type"] for item in response.json()["data"]]


def test_username_availability_and_conflicts() -> None:
    client = make_client()

    updated = client.patch(
        "/api/v1/me", headers=headers("token-a"), json={"handle": "Ada_Dev"}
    )
    assert updated.status_code == 200, updated.text
    assert updated.json()["data"]["handle"] == "ada_dev"

    own_check = client.get(
        "/api/v1/me/username-availability?handle=ada_dev", headers=headers("token-a")
    )
    assert own_check.status_code == 200, own_check.text
    assert own_check.json()["data"]["available"] is True

    taken = client.get(
        "/api/v1/me/username-availability?handle=ADA_DEV", headers=headers("token-b")
    )
    assert taken.status_code == 200, taken.text
    taken_data = taken.json()["data"]
    assert taken_data["available"] is False
    assert taken_data["message"] == "That username is taken."

    conflict = client.patch(
        "/api/v1/me", headers=headers("token-b"), json={"handle": "ada_dev"}
    )
    assert conflict.status_code == 409, conflict.text
    assert conflict.json()["error"]["code"] == "USERNAME_TAKEN"

    invalid = client.get(
        "/api/v1/me/username-availability?handle=ab", headers=headers("token-b")
    )
    invalid_data = invalid.json()["data"]
    assert invalid_data["available"] is False
    assert invalid_data["message"] == "Use 3 to 20 characters."

    reserved = client.patch(
        "/api/v1/me", headers=headers("token-b"), json={"handle": "Admin"}
    )
    assert reserved.status_code == 400, reserved.text
    assert reserved.json()["error"]["code"] == "VALIDATION_ERROR"


def test_notifications_on_approve_schedule_and_submit() -> None:
    client = make_client()
    wid = workspace_id(client, "token-a")
    post = create_post(client, "token-a", wid)
    post_id = post["id"]

    submitted = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post_id}/submit", headers=headers("token-a")
    )
    assert submitted.status_code == 200, submitted.text

    approved = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post_id}/versions/x/approve",
        headers=headers("token-a"),
        json={},
    )
    assert approved.status_code == 200, approved.text

    future = (datetime.now(UTC) + timedelta(days=1)).isoformat()
    scheduled = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post_id}/versions/x/schedule",
        headers=headers("token-a"),
        json={"scheduled_for": future},
    )
    assert scheduled.status_code == 200, scheduled.text

    later = (datetime.now(UTC) + timedelta(days=2)).isoformat()
    rescheduled = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post_id}/versions/x/schedule",
        headers=headers("token-a"),
        json={"scheduled_for": later},
    )
    assert rescheduled.status_code == 200, rescheduled.text

    types = notification_types(client, "token-a", wid)
    assert "post_submitted" in types
    assert "version_approved" in types
    assert "scheduled" in types
    assert "rescheduled" in types

    missing = client.post(
        f"/api/v1/workspaces/{wid}/posts/{uuid4()}/submit", headers=headers("token-a")
    )
    assert missing.status_code == 404, missing.text


def test_approve_all_creates_single_post_approved_notification() -> None:
    client = make_client()
    wid = workspace_id(client, "token-a")
    response = client.post(
        f"/api/v1/workspaces/{wid}/posts",
        headers=headers("token-a"),
        json={
            "title": "Two channels",
            "original_text": "Body",
            "versions": [
                {"platform": "x", "content_text": "Body"},
                {"platform": "linkedin", "content_text": "Body"},
            ],
        },
    )
    assert response.status_code == 201, response.text
    post_id = response.json()["data"]["id"]

    approved_all = client.post(
        f"/api/v1/workspaces/{wid}/posts/{post_id}/versions/approve-all",
        headers=headers("token-a"),
    )
    assert approved_all.status_code == 200, approved_all.text
    payload = approved_all.json()["data"]
    statuses = {item["platform"]: item["status"] for item in payload["versions"]}
    assert statuses == {"x": "approved", "linkedin": "approved"}

    types = notification_types(client, "token-a", wid)
    assert types.count("post_approved") == 1
    assert "version_approved" not in types


def test_client_supplied_ids_and_conflicts() -> None:
    client = make_client()
    wid = workspace_id(client, "token-a")

    post_id = uuid4()
    created = create_post(client, "token-a", wid, id=str(post_id))
    assert created["id"] == str(post_id)

    duplicate = client.post(
        f"/api/v1/workspaces/{wid}/posts",
        headers=headers("token-a"),
        json={
            "id": str(post_id),
            "title": "Duplicate",
            "original_text": "Body",
            "versions": [{"platform": "x", "content_text": "Body"}],
        },
    )
    assert duplicate.status_code == 409, duplicate.text
    assert duplicate.json()["error"]["code"] == "POST_ALREADY_EXISTS"

    memory_id = uuid4()
    memory = client.post(
        f"/api/v1/workspaces/{wid}/persona/memories",
        headers=headers("token-a"),
        json={
            "id": str(memory_id),
            "category": "Writing Style",
            "text": "Prefer short sentences.",
        },
    )
    assert memory.status_code == 201, memory.text
    assert memory.json()["data"]["id"] == str(memory_id)

    media_id = uuid4()
    media = client.post(
        f"/api/v1/workspaces/{wid}/media",
        headers=headers("token-a"),
        json={
            "id": str(media_id),
            "original_filename": "cover.png",
            "kind": "image",
            "mime_type": "image/png",
            "size_bytes": 10,
        },
    )
    assert media.status_code == 201, media.text
    assert media.json()["data"]["id"] == str(media_id)

    resource_id = uuid4()
    resource = client.post(
        f"/api/v1/workspaces/{wid}/brand-profile/resources",
        headers=headers("token-a"),
        json={"id": str(resource_id), "label": "Site", "value": "https://example.com"},
    )
    assert resource.status_code == 201, resource.text
    assert resource.json()["data"]["id"] == str(resource_id)


def test_brand_extra_fields_round_trip() -> None:
    client = make_client()
    wid = workspace_id(client, "token-a")

    updated = client.patch(
        f"/api/v1/workspaces/{wid}/brand-profile",
        headers=headers("token-a"),
        json={
            "brand_name": "Studio",
            "description": "A small studio",
            "mission": "Ship clear things",
            "platform_preferences": {"x": "Short and direct"},
        },
    )
    assert updated.status_code == 200, updated.text
    data = updated.json()["data"]
    assert data["description"] == "A small studio"
    assert data["mission"] == "Ship clear things"
    assert data["platform_preferences"] == {"x": "Short and direct"}

    patched = client.patch(
        f"/api/v1/workspaces/{wid}/brand-profile",
        headers=headers("token-a"),
        json={"content_themes": "Product updates"},
    )
    assert patched.status_code == 200, patched.text
    merged = patched.json()["data"]
    assert merged["content_themes"] == "Product updates"
    assert merged["description"] == "A small studio"
    assert merged["platform_preferences"] == {"x": "Short and direct"}
