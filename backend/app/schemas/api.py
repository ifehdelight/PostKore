from __future__ import annotations

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

Platform = Literal["x", "linkedin", "facebook_pages", "instagram_professional", "threads"]
Workflow = Literal["create_for_me", "help_me_write", "work_with_ideas"]
PersonaCategory = Literal[
    "Identity and Background",
    "Writing Style",
    "Content Interests",
    "Preferences and Restrictions",
    "Audience and Goals",
    "Learned Behaviour",
]


class ApiModel(BaseModel):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)


class ProfileUpdate(ApiModel):
    display_name: str | None = None
    handle: str | None = None
    bio: str | None = None


class ProfileOut(ApiModel):
    id: UUID
    display_name: str = ""
    handle: str = ""
    bio: str = ""
    email: str | None = None
    workspace_id: UUID | None = None


class PostVersionInput(ApiModel):
    platform: Platform
    content_text: str = ""


class PostCreate(ApiModel):
    id: UUID | None = None
    campaign_id: UUID | None = None
    workflow: Workflow = "create_for_me"
    title: str = ""
    original_text: str = ""
    source_text: str | None = None
    audience_or_goal: str = ""
    tone_or_format: str = ""
    use_writing_voice: bool = True
    versions: list[PostVersionInput] = Field(default_factory=list)
    media_asset_ids: list[UUID] = Field(default_factory=list)


class PostUpdate(ApiModel):
    campaign_id: UUID | None = None
    workflow: Workflow | None = None
    title: str | None = None
    original_text: str | None = None
    source_text: str | None = None
    audience_or_goal: str | None = None
    tone_or_format: str | None = None
    use_writing_voice: bool | None = None
    versions: list[PostVersionInput] | None = None
    media_asset_ids: list[UUID] | None = None


class CampaignCreate(ApiModel):
    title: str = ""
    central_message: str = ""


class CampaignUpdate(ApiModel):
    title: str | None = None
    central_message: str | None = None


class ScheduleInput(ApiModel):
    scheduled_for: datetime


class PersonaUpdate(ApiModel):
    tone_style: str | None = None
    writing_notes: str | None = None
    avoid_phrases: str | None = None


class MemoryCreate(ApiModel):
    id: UUID | None = None
    category: PersonaCategory
    text: str
    source: Literal["user_added", "user_edited", "learned"] = "user_added"
    confidence: Literal["Confirmed", "High", "Medium", "Low"] = "Confirmed"
    evidence: str = ""


class MemoryUpdate(ApiModel):
    category: PersonaCategory | None = None
    text: str | None = None
    source: Literal["user_added", "user_edited", "learned"] | None = None
    confidence: Literal["Confirmed", "High", "Medium", "Low"] | None = None
    evidence: str | None = None


class ConsentUpdate(ApiModel):
    personal_learning: bool | None = None
    collective_learning: bool | None = None


class BrandProfileUpdate(ApiModel):
    brand_name: str | None = None
    identity_summary: str | None = None
    brand_voice: str | None = None
    target_audience: str | None = None
    platform_preferences: dict[str, str] | None = None
    # Extended ADR-029 brand fields. Persisted inside platform_preferences
    # under reserved "__extra__:<field>" keys until a dedicated migration
    # adds columns; the service layer packs and unpacks transparently.
    description: str | None = None
    industry: str | None = None
    audience: str | None = None
    mission: str | None = None
    communication_style: str | None = None
    preferred_tone: str | None = None
    writing_preferences: str | None = None
    content_themes: str | None = None
    calls_to_action: str | None = None
    avoid_words: str | None = None
    instructions: str | None = None


class BrandResourceCreate(ApiModel):
    id: UUID | None = None
    label: str = ""
    value: str


class BrandExampleCreate(ApiModel):
    id: UUID | None = None
    title: str = ""
    text: str


class MediaCreate(ApiModel):
    id: UUID | None = None
    original_filename: str
    kind: Literal["image", "video"]
    mime_type: str
    size_bytes: int = Field(ge=0)
    source: Literal["upload", "google_drive"] = "upload"


class NotificationPreferencesUpdate(ApiModel):
    approval_reminders: bool | None = None
    schedule_updates: bool | None = None
    account_alerts: bool | None = None
