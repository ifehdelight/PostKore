from __future__ import annotations

import re
import time
from datetime import datetime
from typing import Any
from uuid import UUID

from app.core.errors import ApiError, bad_request, forbidden, not_found
from app.core.security import AuthenticatedUser
from app.db.records import (
    BrandExampleRecord,
    BrandProfileRecord,
    BrandResourceRecord,
    CampaignRecord,
    ConnectionRecord,
    LearningConsentRecord,
    MediaAssetRecord,
    NotificationPreferencesRecord,
    NotificationRecord,
    PersonaMemoryRecord,
    PersonaSettingsRecord,
    PersonaSuggestionRecord,
    PostRecord,
    PostVersionRecord,
    ProfileRecord,
    WorkspaceRecord,
    new_id,
    utcnow,
)
from app.db.repository import WorkspaceRepository
from app.schemas.api import (
    BrandExampleCreate,
    BrandProfileUpdate,
    BrandResourceCreate,
    CampaignCreate,
    CampaignUpdate,
    ConsentUpdate,
    MediaCreate,
    MemoryCreate,
    MemoryUpdate,
    NotificationPreferencesUpdate,
    PersonaUpdate,
    PostCreate,
    PostUpdate,
    ProfileUpdate,
    ScheduleInput,
)

ALLOWED_IMAGE_MIME_TYPES = {
    "image/avif",
    "image/gif",
    "image/jpeg",
    "image/png",
    "image/webp",
}
ALLOWED_VIDEO_MIME_TYPES = {
    "video/mp4",
    "video/quicktime",
    "video/webm",
}

RESERVED_HANDLES = frozenset(
    {
        "admin", "administrator", "root", "system", "support", "help",
        "postkore", "login", "logout", "signup", "register", "signin",
        "onboarding", "settings", "profile", "account", "dashboard",
        "app", "api", "auth", "oauth", "pricing", "faq", "terms",
        "privacy", "security", "status", "about", "blog", "docs",
        "null", "undefined", "me",
    }
)

PLATFORM_LABELS = {
    "x": "X",
    "instagram_professional": "Instagram",
    "linkedin": "LinkedIn",
    "facebook_pages": "Facebook",
    "threads": "Threads",
}

# Extended brand fields persisted inside platform_preferences under
# reserved keys until a dedicated migration adds real columns.
BRAND_EXTRA_FIELDS = (
    "description",
    "industry",
    "audience",
    "mission",
    "communication_style",
    "preferred_tone",
    "writing_preferences",
    "content_themes",
    "calls_to_action",
    "avoid_words",
    "instructions",
)
BRAND_EXTRA_PREFIX = "__extra__:"

_HANDLE_PATTERN = re.compile(r"[a-z0-9_]+")


def canonical_handle(value: str) -> str:
    return value.strip().lower()


def handle_validation_error(canonical: str) -> str | None:
    if len(canonical) < 3 or len(canonical) > 20:
        return "Use 3 to 20 characters."
    if (
        _HANDLE_PATTERN.fullmatch(canonical) is None
        or not canonical[0].isalnum()
        or not canonical[-1].isalnum()
    ):
        return (
            "Use letters, numbers, and underscores, starting and ending "
            "with a letter or number."
        )
    if canonical in RESERVED_HANDLES:
        return "That username is reserved."
    return None


def iso(value: datetime | None) -> str | None:
    if value is None:
        return None
    if value.tzinfo is None:
        return value.replace(tzinfo=utcnow().tzinfo).isoformat().replace("+00:00", "Z")
    return value.astimezone(utcnow().tzinfo).isoformat().replace("+00:00", "Z")


def profile_payload(profile: ProfileRecord, workspace_id: UUID | None = None) -> dict[str, Any]:
    return {
        "id": str(profile.id),
        "display_name": profile.display_name,
        "handle": profile.handle,
        "bio": profile.bio,
        "email": profile.email,
        "workspace_id": str(workspace_id) if workspace_id else None,
        "created_at": iso(profile.created_at),
        "updated_at": iso(profile.updated_at),
    }


def campaign_payload(campaign: CampaignRecord) -> dict[str, Any]:
    return {
        "id": str(campaign.id),
        "workspace_id": str(campaign.workspace_id),
        "title": campaign.title,
        "central_message": campaign.central_message,
        "created_at": iso(campaign.created_at),
        "updated_at": iso(campaign.updated_at),
    }


def version_payload(version: PostVersionRecord) -> dict[str, Any]:
    return {
        "id": str(version.id),
        "post_id": str(version.post_id),
        "workspace_id": str(version.workspace_id),
        "platform": version.platform,
        "content_text": version.content_text,
        "status": version.status,
        "approved_at": iso(version.approved_at),
        "approved_text_snapshot": version.approved_text_snapshot,
        "approved_by": str(version.approved_by) if version.approved_by else None,
        "scheduled_for": iso(version.scheduled_for),
        "created_at": iso(version.created_at),
        "updated_at": iso(version.updated_at),
    }


def post_payload(bundle: Any) -> dict[str, Any]:
    post: PostRecord = bundle.post
    return {
        "id": str(post.id),
        "workspace_id": str(post.workspace_id),
        "campaign_id": str(post.campaign_id) if post.campaign_id else None,
        "workflow": post.workflow,
        "title": post.title,
        "original_text": post.original_text,
        "source_text": post.source_text,
        "audience_or_goal": post.audience_or_goal,
        "tone_or_format": post.tone_or_format,
        "use_writing_voice": post.use_writing_voice,
        "versions": [version_payload(v) for v in bundle.versions],
        "media_asset_ids": [str(item) for item in bundle.media_asset_ids],
        "created_at": iso(post.created_at),
        "updated_at": iso(post.updated_at),
    }


def persona_payload(persona: PersonaSettingsRecord) -> dict[str, Any]:
    return {
        "workspace_id": str(persona.workspace_id),
        "tone_style": persona.tone_style,
        "writing_notes": persona.writing_notes,
        "avoid_phrases": persona.avoid_phrases,
        "updated_at": iso(persona.updated_at),
    }


def memory_payload(memory: PersonaMemoryRecord) -> dict[str, Any]:
    return {
        "id": str(memory.id),
        "workspace_id": str(memory.workspace_id),
        "category": memory.category,
        "text": memory.text,
        "source": memory.source,
        "confidence": memory.confidence,
        "evidence": memory.evidence,
        "created_at": iso(memory.created_at),
        "updated_at": iso(memory.updated_at),
    }


def suggestion_payload(suggestion: PersonaSuggestionRecord) -> dict[str, Any]:
    return {
        "id": str(suggestion.id),
        "workspace_id": str(suggestion.workspace_id),
        "category": suggestion.category,
        "text": suggestion.text,
        "source": suggestion.source,
        "confidence": suggestion.confidence,
        "status": suggestion.status,
        "created_at": iso(suggestion.created_at),
        "updated_at": iso(suggestion.updated_at),
    }


def consent_payload(consent: LearningConsentRecord) -> dict[str, Any]:
    return {
        "workspace_id": str(consent.workspace_id),
        "personal_learning": consent.personal_learning,
        "collective_learning": consent.collective_learning,
        "updated_at": iso(consent.updated_at),
    }


def brand_payload(brand: BrandProfileRecord) -> dict[str, Any]:
    preferences = dict(brand.platform_preferences or {})
    extras: dict[str, Any] = {}
    for field_name in BRAND_EXTRA_FIELDS:
        raw = preferences.pop(f"{BRAND_EXTRA_PREFIX}{field_name}", "")
        extras[field_name] = raw if isinstance(raw, str) else ""
    payload: dict[str, Any] = {
        "workspace_id": str(brand.workspace_id),
        "brand_name": brand.brand_name,
        "identity_summary": brand.identity_summary,
        "brand_voice": brand.brand_voice,
        "target_audience": brand.target_audience,
        "platform_preferences": preferences,
        "updated_at": iso(brand.updated_at),
    }
    payload.update(extras)
    return payload


def brand_resource_payload(resource: BrandResourceRecord) -> dict[str, Any]:
    return {
        "id": str(resource.id),
        "workspace_id": str(resource.workspace_id),
        "label": resource.label,
        "value": resource.value,
        "added_at": iso(resource.added_at),
    }


def brand_example_payload(example: BrandExampleRecord) -> dict[str, Any]:
    return {
        "id": str(example.id),
        "workspace_id": str(example.workspace_id),
        "title": example.title,
        "text": example.text,
        "added_at": iso(example.added_at),
    }


def media_payload(asset: MediaAssetRecord) -> dict[str, Any]:
    return {
        "id": str(asset.id),
        "workspace_id": str(asset.workspace_id),
        "storage_path": asset.storage_path,
        "original_filename": asset.original_filename,
        "kind": asset.kind,
        "mime_type": asset.mime_type,
        "size_bytes": asset.size_bytes,
        "source": asset.source,
        "created_at": iso(asset.created_at),
    }


def connection_payload(connection: ConnectionRecord) -> dict[str, Any]:
    return {
        "id": str(connection.id),
        "workspace_id": str(connection.workspace_id),
        "provider": connection.provider,
        "kind": connection.kind,
        "account_label": connection.account_label,
        "status": connection.status,
        "granted_scopes": connection.granted_scopes,
        "updated_at": iso(connection.updated_at),
    }


def notification_payload(notification: NotificationRecord) -> dict[str, Any]:
    return {
        "id": str(notification.id),
        "workspace_id": str(notification.workspace_id),
        "type": notification.type,
        "title": notification.title,
        "body": notification.body,
        "target_route": notification.target_route,
        "read_at": iso(notification.read_at),
        "created_at": iso(notification.created_at),
    }


def notification_prefs_payload(prefs: NotificationPreferencesRecord) -> dict[str, Any]:
    return {
        "workspace_id": str(prefs.workspace_id),
        "approval_reminders": prefs.approval_reminders,
        "schedule_updates": prefs.schedule_updates,
        "account_alerts": prefs.account_alerts,
        "updated_at": iso(prefs.updated_at),
    }


class WorkspaceService:
    def __init__(self, repository: WorkspaceRepository) -> None:
        self.repository = repository
        # Short-lived (user, workspace) resolution cache: membership checks
        # would otherwise cost several cross-region DB round trips on every
        # single API request. Membership is owner-only and changes are
        # picked up within the TTL.
        self._workspace_cache: dict[tuple[UUID, UUID], tuple[WorkspaceRecord, float]] = {}

    async def require_workspace(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> WorkspaceRecord:
        user_uuid = UUID(user.id)
        cache_key = (user_uuid, workspace_id)
        now = time.monotonic()
        cached = self._workspace_cache.get(cache_key)
        if cached is not None and cached[1] > now:
            return cached[0]
        workspace = await self.repository.get_workspace_for_user(workspace_id, user_uuid)
        if workspace is None:
            # Conceal cross-workspace resources as missing while keeping a
            # clear forbidden response for workspaces the caller cannot use.
            raise forbidden()
        self._workspace_cache[cache_key] = (workspace, now + 60)
        return workspace

    async def get_me(self, user: AuthenticatedUser) -> dict[str, Any]:
        user_uuid = UUID(user.id)
        profile = await self.repository.ensure_profile(user_uuid, user.email)
        workspace = await self.repository.ensure_workspace(user_uuid)
        return profile_payload(profile, workspace.id)

    async def update_me(
        self, user: AuthenticatedUser, payload: ProfileUpdate
    ) -> dict[str, Any]:
        user_uuid = UUID(user.id)
        profile = await self.repository.ensure_profile(user_uuid, user.email)
        workspace = await self.repository.ensure_workspace(user_uuid)
        handle_value = payload.handle
        if handle_value is not None:
            canonical = canonical_handle(handle_value)
            error = handle_validation_error(canonical)
            if error is not None:
                raise bad_request(error, "VALIDATION_ERROR")
            existing = await self.repository.get_profile_by_handle(canonical)
            if existing is not None and existing.id != user_uuid:
                raise ApiError(409, "USERNAME_TAKEN", "That username is taken.")
            handle_value = canonical
        raw_fields = {
            "display_name": payload.display_name,
            "handle": handle_value,
            "bio": payload.bio,
        }
        fields = {key: value for key, value in raw_fields.items() if value is not None}
        updated = await self.repository.update_profile(user_uuid, fields)
        updated.email = profile.email or user.email
        return profile_payload(updated, workspace.id)

    async def check_username_availability(
        self, user: AuthenticatedUser, handle: str
    ) -> dict[str, Any]:
        user_uuid = UUID(user.id)
        await self.repository.ensure_profile(user_uuid, user.email)
        canonical = canonical_handle(handle)
        error = handle_validation_error(canonical)
        if error is not None:
            return {"available": False, "handle": canonical, "message": error}
        existing = await self.repository.get_profile_by_handle(canonical)
        if existing is not None and existing.id != user_uuid:
            return {
                "available": False,
                "handle": canonical,
                "message": "That username is taken.",
            }
        return {"available": True, "handle": canonical, "message": None}

    async def list_campaigns(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        campaigns = await self.repository.list_campaigns(workspace_id)
        return [campaign_payload(item) for item in campaigns]

    async def create_campaign(
        self, user: AuthenticatedUser, workspace_id: UUID, payload: CampaignCreate
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        campaign = await self.repository.create_campaign(
            CampaignRecord(
                id=new_id(),
                workspace_id=workspace_id,
                title=payload.title,
                central_message=payload.central_message,
            )
        )
        return campaign_payload(campaign)

    async def update_campaign(
        self,
        user: AuthenticatedUser,
        workspace_id: UUID,
        campaign_id: UUID,
        payload: CampaignUpdate,
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        raw_fields = {
            "title": payload.title,
            "central_message": payload.central_message,
        }
        fields = {key: value for key, value in raw_fields.items() if value is not None}
        campaign = await self.repository.update_campaign(workspace_id, campaign_id, fields)
        if campaign is None:
            raise not_found("Campaign not found.")
        return campaign_payload(campaign)

    async def delete_campaign(
        self, user: AuthenticatedUser, workspace_id: UUID, campaign_id: UUID
    ) -> None:
        await self.require_workspace(user, workspace_id)
        if not await self.repository.delete_campaign(workspace_id, campaign_id):
            raise not_found("Campaign not found.")

    def _build_versions(
        self,
        workspace_id: UUID,
        post_id: UUID,
        payload: PostCreate | PostUpdate,
        fallback_text: str,
    ) -> list[PostVersionRecord]:
        versions: list[PostVersionRecord] = []
        seen: set[str] = set()
        source_versions = payload.versions or []
        for item in source_versions:
            if item.platform in seen:
                raise bad_request(f"Duplicate platform version: {item.platform}")
            seen.add(item.platform)
            versions.append(
                PostVersionRecord(
                    id=new_id(),
                    post_id=post_id,
                    workspace_id=workspace_id,
                    platform=item.platform,
                    content_text=item.content_text if item.content_text else fallback_text,
                )
            )
        return versions

    async def _validate_post_references(
        self, workspace_id: UUID, payload: PostCreate | PostUpdate
    ) -> None:
        campaign_id = getattr(payload, "campaign_id", None)
        if campaign_id is not None:
            campaign = await self.repository.get_campaign(workspace_id, campaign_id)
            if campaign is None:
                raise bad_request("Campaign not found in this workspace.", "VALIDATION_ERROR")
        media_ids = getattr(payload, "media_asset_ids", None) or []
        for media_id in media_ids:
            asset = await self.repository.get_media(workspace_id, media_id)
            if asset is None:
                raise bad_request("Media asset not found in this workspace.", "VALIDATION_ERROR")

    async def list_posts(self, user: AuthenticatedUser, workspace_id: UUID) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        return [post_payload(item) for item in await self.repository.list_posts(workspace_id)]

    async def create_post(
        self, user: AuthenticatedUser, workspace_id: UUID, payload: PostCreate
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        await self._validate_post_references(workspace_id, payload)
        post_id = payload.id or new_id()
        if payload.id is not None:
            existing = await self.repository.get_post(workspace_id, post_id)
            if existing is not None:
                raise ApiError(
                    409, "POST_ALREADY_EXISTS", "A post with this id already exists."
                )
        post = PostRecord(
            id=post_id,
            workspace_id=workspace_id,
            campaign_id=payload.campaign_id,
            workflow=payload.workflow,
            title=payload.title,
            original_text=payload.original_text,
            source_text=payload.source_text,
            audience_or_goal=payload.audience_or_goal,
            tone_or_format=payload.tone_or_format,
            use_writing_voice=payload.use_writing_voice,
        )
        versions = self._build_versions(workspace_id, post_id, payload, payload.original_text)
        bundle = await self.repository.create_post(post, versions, payload.media_asset_ids)
        return post_payload(bundle)

    async def get_post(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        bundle = await self.repository.get_post(workspace_id, post_id)
        if bundle is None:
            raise not_found("Post not found.")
        return post_payload(bundle)

    async def update_post(
        self,
        user: AuthenticatedUser,
        workspace_id: UUID,
        post_id: UUID,
        payload: PostUpdate,
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        await self._validate_post_references(workspace_id, payload)
        fields: dict[str, Any] = {}
        data = payload.model_dump(exclude_unset=True)
        for key in (
            "campaign_id",
            "workflow",
            "title",
            "original_text",
            "source_text",
            "audience_or_goal",
            "tone_or_format",
            "use_writing_voice",
        ):
            if key in data:
                fields[key] = data[key]
        versions = None
        if payload.versions is not None:
            versions = self._build_versions(
                workspace_id, post_id, payload, payload.original_text or ""
            )
        bundle = await self.repository.update_post(
            workspace_id,
            post_id,
            fields,
            versions,
            payload.media_asset_ids,
        )
        if bundle is None:
            raise not_found("Post not found.")
        return post_payload(bundle)

    async def delete_post(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID
    ) -> None:
        await self.require_workspace(user, workspace_id)
        if not await self.repository.delete_post(workspace_id, post_id):
            raise not_found("Post not found.")

    async def _require_version(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRecord:
        await self.require_workspace(user, workspace_id)
        bundle = await self.repository.get_post(workspace_id, post_id)
        if bundle is None:
            raise not_found("Post not found.")
        for version in bundle.versions:
            if version.platform == platform:
                return version
        raise not_found("Post version not found.")

    async def _notify(
        self,
        workspace_id: UUID,
        *,
        ntype: str,
        title: str,
        body: str,
        target_route: str,
    ) -> None:
        await self.repository.create_notification(
            NotificationRecord(
                id=new_id(),
                workspace_id=workspace_id,
                type=ntype,
                title=title,
                body=body,
                target_route=target_route,
            )
        )

    async def approve_version(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID, platform: str
    ) -> dict[str, Any]:
        await self._require_version(user, workspace_id, post_id, platform)
        version = await self.repository.approve_version(
            workspace_id, post_id, platform, UUID(user.id)
        )
        if version is None:
            raise not_found("Post version not found.")
        label = PLATFORM_LABELS.get(platform, platform)
        await self._notify(
            workspace_id,
            ntype="version_approved",
            title="Version approved",
            body=f"{label} version approved",
            target_route=f"/app/library?tab=pending&draft={post_id}",
        )
        return version_payload(version)

    async def approve_all_versions(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        bundle = await self.repository.get_post(workspace_id, post_id)
        if bundle is None:
            raise not_found("Post not found.")
        if not bundle.versions:
            raise not_found("Post version not found.")
        for item in bundle.versions:
            await self.repository.approve_version(
                workspace_id, post_id, item.platform, UUID(user.id)
            )
        await self._notify(
            workspace_id,
            ntype="post_approved",
            title="Post approved",
            body=bundle.post.title or "Your post was approved.",
            target_route=f"/app/library?tab=approved&draft={post_id}",
        )
        fresh = await self.repository.get_post(workspace_id, post_id)
        return post_payload(fresh if fresh is not None else bundle)

    async def unapprove_version(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID, platform: str
    ) -> dict[str, Any]:
        await self._require_version(user, workspace_id, post_id, platform)
        version = await self.repository.unapprove_version(workspace_id, post_id, platform)
        if version is None:
            raise not_found("Post version not found.")
        return version_payload(version)

    async def schedule_version(
        self,
        user: AuthenticatedUser,
        workspace_id: UUID,
        post_id: UUID,
        platform: str,
        payload: ScheduleInput,
    ) -> dict[str, Any]:
        version = await self._require_version(user, workspace_id, post_id, platform)
        if payload.scheduled_for.tzinfo is None:
            raise bad_request("scheduled_for must include a timezone.", "VALIDATION_ERROR")
        if payload.scheduled_for <= utcnow():
            raise bad_request("scheduled_for must be in the future.", "VALIDATION_ERROR")
        approved = (
            version.approved_at is not None
            and version.approved_text_snapshot == version.content_text
        )
        if not approved:
            raise ApiError(
                409,
                "VERSION_NOT_APPROVED",
                "This version must be approved before it can be scheduled.",
            )
        was_scheduled = version.scheduled_for is not None
        scheduled = await self.repository.schedule_version(
            workspace_id, post_id, platform, payload.scheduled_for
        )
        if scheduled is None:
            raise not_found("Post version not found.")
        when = scheduled.scheduled_for or payload.scheduled_for
        bundle = await self.repository.get_post(workspace_id, post_id)
        post_title = bundle.post.title if bundle is not None else ""
        await self._notify(
            workspace_id,
            ntype="rescheduled" if was_scheduled else "scheduled",
            title="Rescheduled in PostKore" if was_scheduled else "Scheduled in PostKore",
            body=f"{post_title or 'Your post'} · {when:%a, %b %-d at %-I:%M %p}",
            target_route=f"/app/calendar?date={when:%Y-%m-%d}",
        )
        return version_payload(scheduled)

    async def unschedule_version(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID, platform: str
    ) -> dict[str, Any]:
        await self._require_version(user, workspace_id, post_id, platform)
        version = await self.repository.unschedule_version(workspace_id, post_id, platform)
        if version is None:
            raise not_found("Post version not found.")
        bundle = await self.repository.get_post(workspace_id, post_id)
        post_title = bundle.post.title if bundle is not None else ""
        await self._notify(
            workspace_id,
            ntype="unscheduled",
            title="Removed from schedule",
            body=post_title or "Your post",
            target_route="/app/calendar",
        )
        return version_payload(version)

    async def submit_post(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        bundle = await self.repository.get_post(workspace_id, post_id)
        if bundle is None:
            raise not_found("Post not found.")
        await self._notify(
            workspace_id,
            ntype="post_submitted",
            title="Sent for review",
            body=bundle.post.title or "Your post",
            target_route=f"/app/library?tab=pending&draft={post_id}",
        )
        return post_payload(bundle)

    async def calendar(
        self,
        user: AuthenticatedUser,
        workspace_id: UUID,
        start: datetime | None,
        end: datetime | None,
    ) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        versions = await self.repository.list_scheduled_versions(workspace_id, start, end)
        return [version_payload(version) for version in versions]

    async def get_persona(self, user: AuthenticatedUser, workspace_id: UUID) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        persona = await self.repository.get_persona(workspace_id)
        return persona_payload(persona)

    async def update_persona(
        self, user: AuthenticatedUser, workspace_id: UUID, payload: PersonaUpdate
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        raw_fields = {
            "tone_style": payload.tone_style,
            "writing_notes": payload.writing_notes,
            "avoid_phrases": payload.avoid_phrases,
        }
        fields = {key: value for key, value in raw_fields.items() if value is not None}
        persona = await self.repository.update_persona(workspace_id, fields)
        return persona_payload(persona)

    async def list_memories(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        memories = await self.repository.list_memories(workspace_id)
        return [memory_payload(item) for item in memories]

    async def create_memory(
        self, user: AuthenticatedUser, workspace_id: UUID, payload: MemoryCreate
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        if payload.id is not None:
            existing = await self.repository.get_memory(workspace_id, payload.id)
            if existing is not None:
                raise ApiError(
                    409,
                    "MEMORY_ALREADY_EXISTS",
                    "A memory with this id already exists.",
                )
        memory = PersonaMemoryRecord(
            id=payload.id or new_id(),
            workspace_id=workspace_id,
            category=payload.category,
            text=payload.text,
            source=payload.source,
            confidence=payload.confidence,
            evidence=payload.evidence,
        )
        created = await self.repository.create_memory(memory)
        return memory_payload(created)

    async def update_memory(
        self,
        user: AuthenticatedUser,
        workspace_id: UUID,
        memory_id: UUID,
        payload: MemoryUpdate,
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        fields = payload.model_dump(exclude_unset=True)
        memory = await self.repository.update_memory(workspace_id, memory_id, fields)
        if memory is None:
            raise not_found("Memory not found.")
        return memory_payload(memory)

    async def delete_memory(
        self, user: AuthenticatedUser, workspace_id: UUID, memory_id: UUID
    ) -> None:
        await self.require_workspace(user, workspace_id)
        if not await self.repository.delete_memory(workspace_id, memory_id):
            raise not_found("Memory not found.")

    async def list_suggestions(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        return [
            suggestion_payload(item)
            for item in await self.repository.list_suggestions(workspace_id, pending_only=True)
        ]

    async def accept_suggestion(
        self, user: AuthenticatedUser, workspace_id: UUID, suggestion_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        suggestion = await self.repository.get_suggestion(workspace_id, suggestion_id)
        if suggestion is None or suggestion.status != "pending":
            raise not_found("Suggestion not found.")
        memory = PersonaMemoryRecord(
            id=new_id(),
            workspace_id=workspace_id,
            category=suggestion.category,
            text=suggestion.text,
            source="learned",
            confidence=suggestion.confidence,
            evidence=suggestion.source,
        )
        created = await self.repository.create_memory(memory)
        await self.repository.update_suggestion_status(workspace_id, suggestion_id, "accepted")
        return memory_payload(created)

    async def dismiss_suggestion(
        self, user: AuthenticatedUser, workspace_id: UUID, suggestion_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        updated = await self.repository.update_suggestion_status(
            workspace_id, suggestion_id, "dismissed"
        )
        if updated is None:
            raise not_found("Suggestion not found.")
        return suggestion_payload(updated)

    async def reset_persona(self, user: AuthenticatedUser, workspace_id: UUID) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        await self.repository.reset_persona(workspace_id)
        persona = await self.repository.get_persona(workspace_id)
        return persona_payload(persona)

    async def get_consent(self, user: AuthenticatedUser, workspace_id: UUID) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        return consent_payload(await self.repository.get_consent(workspace_id))

    async def update_consent(
        self, user: AuthenticatedUser, workspace_id: UUID, payload: ConsentUpdate
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        raw_fields = {
            "personal_learning": payload.personal_learning,
            "collective_learning": payload.collective_learning,
        }
        fields = {key: value for key, value in raw_fields.items() if value is not None}
        return consent_payload(await self.repository.update_consent(workspace_id, fields))

    async def get_brand_profile(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        return brand_payload(await self.repository.get_brand_profile(workspace_id))

    async def update_brand_profile(
        self,
        user: AuthenticatedUser,
        workspace_id: UUID,
        payload: BrandProfileUpdate,
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        fields = payload.model_dump(exclude_unset=True)
        extras = {
            name: fields.pop(name) for name in BRAND_EXTRA_FIELDS if name in fields
        }
        if extras or "platform_preferences" in fields:
            current = await self.repository.get_brand_profile(workspace_id)
            merged: dict[str, Any] = dict(
                fields.get("platform_preferences") or current.platform_preferences or {}
            )
            for name, value in extras.items():
                if value is not None:
                    merged[f"{BRAND_EXTRA_PREFIX}{name}"] = value
            fields["platform_preferences"] = merged
        brand = await self.repository.update_brand_profile(workspace_id, fields)
        return brand_payload(brand)

    async def list_brand_resources(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        return [
            brand_resource_payload(item)
            for item in await self.repository.list_brand_resources(workspace_id)
        ]

    async def create_brand_resource(
        self, user: AuthenticatedUser, workspace_id: UUID, payload: BrandResourceCreate
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        if payload.id is not None:
            existing_items = await self.repository.list_brand_resources(workspace_id)
            if any(item.id == payload.id for item in existing_items):
                raise ApiError(
                    409,
                    "RESOURCE_ALREADY_EXISTS",
                    "A resource with this id already exists.",
                )
        resource = BrandResourceRecord(
            id=payload.id or new_id(),
            workspace_id=workspace_id,
            label=payload.label,
            value=payload.value,
        )
        return brand_resource_payload(await self.repository.create_brand_resource(resource))

    async def delete_brand_resource(
        self, user: AuthenticatedUser, workspace_id: UUID, resource_id: UUID
    ) -> None:
        await self.require_workspace(user, workspace_id)
        if not await self.repository.delete_brand_resource(workspace_id, resource_id):
            raise not_found("Reference resource not found.")

    async def list_brand_examples(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        return [
            brand_example_payload(item)
            for item in await self.repository.list_brand_examples(workspace_id)
        ]

    async def create_brand_example(
        self, user: AuthenticatedUser, workspace_id: UUID, payload: BrandExampleCreate
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        if payload.id is not None:
            existing_items = await self.repository.list_brand_examples(workspace_id)
            if any(item.id == payload.id for item in existing_items):
                raise ApiError(
                    409,
                    "EXAMPLE_ALREADY_EXISTS",
                    "An example with this id already exists.",
                )
        example = BrandExampleRecord(
            id=payload.id or new_id(),
            workspace_id=workspace_id,
            title=payload.title,
            text=payload.text,
        )
        return brand_example_payload(await self.repository.create_brand_example(example))

    async def delete_brand_example(
        self, user: AuthenticatedUser, workspace_id: UUID, example_id: UUID
    ) -> None:
        await self.require_workspace(user, workspace_id)
        if not await self.repository.delete_brand_example(workspace_id, example_id):
            raise not_found("Writing example not found.")

    async def list_media(self, user: AuthenticatedUser, workspace_id: UUID) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        return [media_payload(item) for item in await self.repository.list_media(workspace_id)]

    async def create_media(
        self, user: AuthenticatedUser, workspace_id: UUID, payload: MediaCreate, max_bytes: int
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        allowed = ALLOWED_IMAGE_MIME_TYPES if payload.kind == "image" else ALLOWED_VIDEO_MIME_TYPES
        if payload.mime_type not in allowed:
            raise bad_request("Unsupported media type.", "VALIDATION_ERROR")
        if payload.size_bytes > max_bytes:
            raise ApiError(413, "PAYLOAD_TOO_LARGE", "The uploaded file exceeds the size limit.")
        asset_id = payload.id or new_id()
        if payload.id is not None:
            existing = await self.repository.get_media(workspace_id, asset_id)
            if existing is not None:
                raise ApiError(
                    409, "MEDIA_ALREADY_EXISTS", "A media asset with this id exists."
                )
        safe_name = payload.original_filename.replace("/", "_").replace("\\", "_") or "upload"
        asset = MediaAssetRecord(
            id=asset_id,
            workspace_id=workspace_id,
            storage_path=f"{workspace_id}/{asset_id}/{safe_name}",
            original_filename=payload.original_filename,
            kind=payload.kind,
            mime_type=payload.mime_type,
            size_bytes=payload.size_bytes,
            source=payload.source,
        )
        created = await self.repository.create_media(asset)
        return media_payload(created)

    async def delete_media(
        self, user: AuthenticatedUser, workspace_id: UUID, media_id: UUID
    ) -> None:
        await self.require_workspace(user, workspace_id)
        if not await self.repository.delete_media(workspace_id, media_id):
            raise not_found("Media asset not found.")

    async def list_connections(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        return [
            connection_payload(item)
            for item in await self.repository.list_connections(workspace_id)
        ]

    async def list_notifications(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> list[dict[str, Any]]:
        await self.require_workspace(user, workspace_id)
        return [
            notification_payload(item)
            for item in await self.repository.list_notifications(workspace_id)
        ]

    async def mark_notification_read(
        self, user: AuthenticatedUser, workspace_id: UUID, notification_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        notification = await self.repository.mark_notification_read(workspace_id, notification_id)
        if notification is None:
            raise not_found("Notification not found.")
        return notification_payload(notification)

    async def mark_all_notifications_read(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        count = await self.repository.mark_all_notifications_read(workspace_id)
        return {"updated_count": count}

    async def get_notification_preferences(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        prefs = await self.repository.get_notification_preferences(workspace_id)
        return notification_prefs_payload(prefs)

    async def update_notification_preferences(
        self,
        user: AuthenticatedUser,
        workspace_id: UUID,
        payload: NotificationPreferencesUpdate,
    ) -> dict[str, Any]:
        await self.require_workspace(user, workspace_id)
        fields = payload.model_dump(exclude_unset=True)
        prefs = await self.repository.update_notification_preferences(workspace_id, fields)
        return notification_prefs_payload(prefs)

    async def get_workspace_bootstrap(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> dict[str, Any]:
        """Aggregate read for client hydration (one request, many queries)."""
        workspace = await self.require_workspace(user, workspace_id)
        posts = await self.repository.list_posts(workspace_id)
        persona = await self.repository.get_persona(workspace_id)
        memories = await self.repository.list_memories(workspace_id)
        suggestions = await self.repository.list_suggestions(
            workspace_id, pending_only=True
        )
        consent = await self.repository.get_consent(workspace_id)
        brand = await self.repository.get_brand_profile(workspace_id)
        resources = await self.repository.list_brand_resources(workspace_id)
        examples = await self.repository.list_brand_examples(workspace_id)
        media = await self.repository.list_media(workspace_id)
        connections = await self.repository.list_connections(workspace_id)
        notifications = await self.repository.list_notifications(workspace_id)
        prefs = await self.repository.get_notification_preferences(workspace_id)
        return {
            "workspace_id": str(workspace.id),
            "posts": [post_payload(item) for item in posts],
            "persona": persona_payload(persona),
            "memories": [memory_payload(item) for item in memories],
            "suggestions": [suggestion_payload(item) for item in suggestions],
            "learning_consent": consent_payload(consent),
            "brand_profile": brand_payload(brand),
            "brand_resources": [brand_resource_payload(item) for item in resources],
            "brand_examples": [brand_example_payload(item) for item in examples],
            "media_assets": [media_payload(item) for item in media],
            "connections": [connection_payload(item) for item in connections],
            "notifications": [notification_payload(item) for item in notifications],
            "notification_preferences": notification_prefs_payload(prefs),
        }

    async def export_workspace(self, user: AuthenticatedUser, workspace_id: UUID) -> dict[str, Any]:
        workspace = await self.require_workspace(user, workspace_id)
        posts = await self.repository.list_posts(workspace_id)
        campaigns = await self.repository.list_campaigns(workspace_id)
        persona = await self.repository.get_persona(workspace_id)
        memories = await self.repository.list_memories(workspace_id)
        suggestions = await self.repository.list_suggestions(workspace_id, pending_only=False)
        consent = await self.repository.get_consent(workspace_id)
        brand = await self.repository.get_brand_profile(workspace_id)
        resources = await self.repository.list_brand_resources(workspace_id)
        examples = await self.repository.list_brand_examples(workspace_id)
        media = await self.repository.list_media(workspace_id)
        connections = await self.repository.list_connections(workspace_id)
        notifications = await self.repository.list_notifications(workspace_id)
        prefs = await self.repository.get_notification_preferences(workspace_id)
        return {
            "workspace": {
                "id": str(workspace.id),
                "owner_user_id": str(workspace.owner_user_id),
                "name": workspace.name,
                "created_at": iso(workspace.created_at),
                "updated_at": iso(workspace.updated_at),
            },
            "posts": [post_payload(item) for item in posts],
            "campaigns": [campaign_payload(item) for item in campaigns],
            "persona": persona_payload(persona),
            "memories": [memory_payload(item) for item in memories],
            "suggestions": [suggestion_payload(item) for item in suggestions],
            "learning_consent": consent_payload(consent),
            "brand_profile": {
                **brand_payload(brand),
                "reference_resources": [brand_resource_payload(item) for item in resources],
                "writing_examples": [brand_example_payload(item) for item in examples],
            },
            "media_assets": [media_payload(item) for item in media],
            "connections": [connection_payload(item) for item in connections],
            "notifications": [notification_payload(item) for item in notifications],
            "notification_preferences": notification_prefs_payload(prefs),
            "exported_at": iso(utcnow()),
        }
