from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any
from uuid import UUID, uuid4


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


@dataclass
class ProfileRecord:
    id: UUID
    display_name: str = ""
    handle: str = ""
    bio: str = ""
    email: str | None = None
    created_at: datetime = field(default_factory=utcnow)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class WorkspaceRecord:
    id: UUID
    owner_user_id: UUID
    name: str = "My workspace"
    created_at: datetime = field(default_factory=utcnow)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class CampaignRecord:
    id: UUID
    workspace_id: UUID
    title: str = ""
    central_message: str = ""
    created_at: datetime = field(default_factory=utcnow)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class PostRecord:
    id: UUID
    workspace_id: UUID
    campaign_id: UUID | None = None
    workflow: str = "create_for_me"
    title: str = ""
    original_text: str = ""
    source_text: str | None = None
    audience_or_goal: str = ""
    tone_or_format: str = ""
    use_writing_voice: bool = True
    created_at: datetime = field(default_factory=utcnow)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class PostVersionRecord:
    id: UUID
    post_id: UUID
    workspace_id: UUID
    platform: str
    content_text: str = ""
    status: str = "draft"
    approved_at: datetime | None = None
    approved_text_snapshot: str | None = None
    approved_by: UUID | None = None
    scheduled_for: datetime | None = None
    created_at: datetime = field(default_factory=utcnow)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class PersonaSettingsRecord:
    workspace_id: UUID
    tone_style: str = ""
    writing_notes: str = ""
    avoid_phrases: str = ""
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class PersonaMemoryRecord:
    id: UUID
    workspace_id: UUID
    category: str
    text: str
    source: str = "user_added"
    confidence: str = "Confirmed"
    evidence: str = ""
    created_at: datetime = field(default_factory=utcnow)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class PersonaSuggestionRecord:
    id: UUID
    workspace_id: UUID
    category: str
    text: str
    source: str = ""
    confidence: str = "Medium"
    status: str = "pending"
    created_at: datetime = field(default_factory=utcnow)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class LearningConsentRecord:
    workspace_id: UUID
    personal_learning: bool = False
    collective_learning: bool = False
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class BrandProfileRecord:
    workspace_id: UUID
    brand_name: str = ""
    identity_summary: str = ""
    brand_voice: str = ""
    target_audience: str = ""
    platform_preferences: dict[str, Any] = field(default_factory=dict)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class BrandResourceRecord:
    id: UUID
    workspace_id: UUID
    label: str = ""
    value: str = ""
    added_at: datetime = field(default_factory=utcnow)


@dataclass
class BrandExampleRecord:
    id: UUID
    workspace_id: UUID
    title: str = ""
    text: str = ""
    added_at: datetime = field(default_factory=utcnow)


@dataclass
class MediaAssetRecord:
    id: UUID
    workspace_id: UUID
    storage_path: str
    original_filename: str = ""
    kind: str = "image"
    mime_type: str = ""
    size_bytes: int = 0
    source: str = "upload"
    created_at: datetime = field(default_factory=utcnow)


@dataclass
class ConnectionRecord:
    id: UUID
    workspace_id: UUID
    provider: str
    kind: str
    account_label: str = ""
    status: str = "disconnected"
    granted_scopes: list[Any] = field(default_factory=list)
    updated_at: datetime = field(default_factory=utcnow)


@dataclass
class NotificationRecord:
    id: UUID
    workspace_id: UUID
    type: str = "info"
    title: str = ""
    body: str = ""
    target_route: str = "/app/home"
    read_at: datetime | None = None
    created_at: datetime = field(default_factory=utcnow)


@dataclass
class NotificationPreferencesRecord:
    workspace_id: UUID
    approval_reminders: bool = True
    schedule_updates: bool = True
    account_alerts: bool = True
    updated_at: datetime = field(default_factory=utcnow)


def new_id() -> UUID:
    return uuid4()
