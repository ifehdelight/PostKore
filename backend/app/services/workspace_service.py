from __future__ import annotations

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
    return {
        "workspace_id": str(brand.workspace_id),
        "brand_name": brand.brand_name,
        "identity_summary": brand.identity_summary,
        "brand_voice": brand.brand_voice,
        "target_audience": brand.target_audience,
        "platform_preferences": brand.platform_preferences,
        "updated_at": iso(brand.updated_at),
    }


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

    async def require_workspace(
        self, user: AuthenticatedUser, workspace_id: UUID
    ) -> WorkspaceRecord:
        user_uuid = UUID(user.id)
        workspace = await self.repository.get_workspace_for_user(workspace_id, user_uuid)
        if workspace is None:
            # Conceal cross-workspace resources as missing while keeping a
            # clear forbidden response for workspaces the caller cannot use.
            raise forbidden()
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
        raw_fields = {
            "display_name": payload.display_name,
            "handle": payload.handle,
            "bio": payload.bio,
        }
        fields = {key: value for key, value in raw_fields.items() if value is not None}
        updated = await self.repository.update_profile(user_uuid, fields)
        updated.email = profile.email or user.email
        return profile_payload(updated, workspace.id)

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
        post_id = new_id()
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

    async def approve_version(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID, platform: str
    ) -> dict[str, Any]:
        await self._require_version(user, workspace_id, post_id, platform)
        version = await self.repository.approve_version(
            workspace_id, post_id, platform, UUID(user.id)
        )
        if version is None:
            raise not_found("Post version not found.")
        return version_payload(version)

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
        scheduled = await self.repository.schedule_version(
            workspace_id, post_id, platform, payload.scheduled_for
        )
        if scheduled is None:
            raise not_found("Post version not found.")
        return version_payload(scheduled)

    async def unschedule_version(
        self, user: AuthenticatedUser, workspace_id: UUID, post_id: UUID, platform: str
    ) -> dict[str, Any]:
        await self._require_version(user, workspace_id, post_id, platform)
        version = await self.repository.unschedule_version(workspace_id, post_id, platform)
        if version is None:
            raise not_found("Post version not found.")
        return version_payload(version)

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
        memory = PersonaMemoryRecord(
            id=new_id(),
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
        resource = BrandResourceRecord(
            id=new_id(), workspace_id=workspace_id, label=payload.label, value=payload.value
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
        example = BrandExampleRecord(
            id=new_id(), workspace_id=workspace_id, title=payload.title, text=payload.text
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
        asset_id = new_id()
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
