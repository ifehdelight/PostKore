from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Protocol
from uuid import UUID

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


@dataclass
class PostBundle:
    post: PostRecord
    versions: list[PostVersionRecord] = field(default_factory=list)
    media_asset_ids: list[UUID] = field(default_factory=list)


class WorkspaceRepository(Protocol):
    async def ping(self) -> None: ...

    async def ensure_profile(self, user_id: UUID, email: str | None) -> ProfileRecord: ...

    async def update_profile(self, user_id: UUID, fields: dict[str, str]) -> ProfileRecord: ...

    async def get_profile_by_handle(self, canonical_handle: str) -> ProfileRecord | None: ...

    async def ensure_workspace(self, user_id: UUID) -> WorkspaceRecord: ...

    async def get_workspace_for_user(
        self, workspace_id: UUID, user_id: UUID
    ) -> WorkspaceRecord | None: ...

    async def list_campaigns(self, workspace_id: UUID) -> list[CampaignRecord]: ...

    async def create_campaign(self, campaign: CampaignRecord) -> CampaignRecord: ...

    async def get_campaign(
        self, workspace_id: UUID, campaign_id: UUID
    ) -> CampaignRecord | None: ...

    async def update_campaign(
        self, workspace_id: UUID, campaign_id: UUID, fields: dict[str, str]
    ) -> CampaignRecord | None: ...

    async def delete_campaign(self, workspace_id: UUID, campaign_id: UUID) -> bool: ...

    async def list_posts(self, workspace_id: UUID) -> list[PostBundle]: ...

    async def get_post(self, workspace_id: UUID, post_id: UUID) -> PostBundle | None: ...

    async def create_post(
        self,
        post: PostRecord,
        versions: list[PostVersionRecord],
        media_asset_ids: list[UUID],
    ) -> PostBundle: ...

    async def update_post(
        self,
        workspace_id: UUID,
        post_id: UUID,
        fields: dict[str, Any],
        versions: list[PostVersionRecord] | None,
        media_asset_ids: list[UUID] | None,
    ) -> PostBundle | None: ...

    async def delete_post(self, workspace_id: UUID, post_id: UUID) -> bool: ...

    async def approve_version(
        self, workspace_id: UUID, post_id: UUID, platform: str, user_id: UUID
    ) -> PostVersionRecord | None: ...

    async def unapprove_version(
        self, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRecord | None: ...

    async def schedule_version(
        self, workspace_id: UUID, post_id: UUID, platform: str, scheduled_for: datetime
    ) -> PostVersionRecord | None: ...

    async def unschedule_version(
        self, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRecord | None: ...

    async def list_scheduled_versions(
        self, workspace_id: UUID, start: datetime | None, end: datetime | None
    ) -> list[PostVersionRecord]: ...

    async def get_persona(self, workspace_id: UUID) -> PersonaSettingsRecord: ...

    async def update_persona(
        self, workspace_id: UUID, fields: dict[str, str]
    ) -> PersonaSettingsRecord: ...

    async def list_memories(self, workspace_id: UUID) -> list[PersonaMemoryRecord]: ...

    async def create_memory(self, memory: PersonaMemoryRecord) -> PersonaMemoryRecord: ...

    async def get_memory(
        self, workspace_id: UUID, memory_id: UUID
    ) -> PersonaMemoryRecord | None: ...

    async def update_memory(
        self, workspace_id: UUID, memory_id: UUID, fields: dict[str, Any]
    ) -> PersonaMemoryRecord | None: ...

    async def delete_memory(self, workspace_id: UUID, memory_id: UUID) -> bool: ...

    async def list_suggestions(
        self, workspace_id: UUID, pending_only: bool = True
    ) -> list[PersonaSuggestionRecord]: ...

    async def create_suggestion(
        self, suggestion: PersonaSuggestionRecord
    ) -> PersonaSuggestionRecord: ...

    async def get_suggestion(
        self, workspace_id: UUID, suggestion_id: UUID
    ) -> PersonaSuggestionRecord | None: ...

    async def update_suggestion_status(
        self, workspace_id: UUID, suggestion_id: UUID, status: str
    ) -> PersonaSuggestionRecord | None: ...

    async def reset_persona(self, workspace_id: UUID) -> None: ...

    async def get_consent(self, workspace_id: UUID) -> LearningConsentRecord: ...

    async def update_consent(
        self, workspace_id: UUID, fields: dict[str, bool]
    ) -> LearningConsentRecord: ...

    async def get_brand_profile(self, workspace_id: UUID) -> BrandProfileRecord: ...

    async def update_brand_profile(
        self, workspace_id: UUID, fields: dict[str, Any]
    ) -> BrandProfileRecord: ...

    async def list_brand_resources(self, workspace_id: UUID) -> list[BrandResourceRecord]: ...

    async def create_brand_resource(
        self, resource: BrandResourceRecord
    ) -> BrandResourceRecord: ...

    async def delete_brand_resource(self, workspace_id: UUID, resource_id: UUID) -> bool: ...

    async def list_brand_examples(self, workspace_id: UUID) -> list[BrandExampleRecord]: ...

    async def create_brand_example(
        self, example: BrandExampleRecord
    ) -> BrandExampleRecord: ...

    async def delete_brand_example(self, workspace_id: UUID, example_id: UUID) -> bool: ...

    async def list_media(self, workspace_id: UUID) -> list[MediaAssetRecord]: ...

    async def create_media(self, asset: MediaAssetRecord) -> MediaAssetRecord: ...

    async def get_media(
        self, workspace_id: UUID, media_id: UUID
    ) -> MediaAssetRecord | None: ...

    async def delete_media(self, workspace_id: UUID, media_id: UUID) -> bool: ...

    async def list_connections(self, workspace_id: UUID) -> list[ConnectionRecord]: ...

    async def create_notification(
        self, notification: NotificationRecord
    ) -> NotificationRecord: ...

    async def list_notifications(self, workspace_id: UUID) -> list[NotificationRecord]: ...

    async def mark_notification_read(
        self, workspace_id: UUID, notification_id: UUID
    ) -> NotificationRecord | None: ...

    async def mark_all_notifications_read(self, workspace_id: UUID) -> int: ...

    async def get_notification_preferences(
        self, workspace_id: UUID
    ) -> NotificationPreferencesRecord: ...

    async def update_notification_preferences(
        self, workspace_id: UUID, fields: dict[str, bool]
    ) -> NotificationPreferencesRecord: ...


def apply_version_edit(version: PostVersionRecord, new_text: str) -> None:
    if new_text == version.content_text:
        return
    was_approved = version.approved_at is not None or version.status in {
        "approved",
        "scheduled",
    }
    version.content_text = new_text
    version.updated_at = utcnow()
    if was_approved:
        version.approved_at = None
        version.approved_text_snapshot = None
        version.approved_by = None
        version.scheduled_for = None
        version.status = "draft"


class InMemoryWorkspaceRepository:
    def __init__(self) -> None:
        self.profiles: dict[UUID, ProfileRecord] = {}
        self.workspaces: dict[UUID, WorkspaceRecord] = {}
        self.members: dict[UUID, set[UUID]] = {}
        self.campaigns: dict[UUID, CampaignRecord] = {}
        self.posts: dict[UUID, PostRecord] = {}
        self.versions: dict[tuple[UUID, str], PostVersionRecord] = {}
        self.post_media: dict[UUID, list[UUID]] = {}
        self.persona_settings: dict[UUID, PersonaSettingsRecord] = {}
        self.memories: dict[UUID, PersonaMemoryRecord] = {}
        self.suggestions: dict[UUID, PersonaSuggestionRecord] = {}
        self.consent: dict[UUID, LearningConsentRecord] = {}
        self.brand_profiles: dict[UUID, BrandProfileRecord] = {}
        self.brand_resources: dict[UUID, BrandResourceRecord] = {}
        self.brand_examples: dict[UUID, BrandExampleRecord] = {}
        self.media: dict[UUID, MediaAssetRecord] = {}
        self.connections: dict[UUID, ConnectionRecord] = {}
        self.notifications: dict[UUID, NotificationRecord] = {}
        self.notification_prefs: dict[UUID, NotificationPreferencesRecord] = {}

    async def ping(self) -> None:
        return None

    def _ensure_singletons(self, workspace_id: UUID) -> None:
        self.persona_settings.setdefault(workspace_id, PersonaSettingsRecord(workspace_id))
        self.consent.setdefault(workspace_id, LearningConsentRecord(workspace_id))
        self.brand_profiles.setdefault(workspace_id, BrandProfileRecord(workspace_id))
        self.notification_prefs.setdefault(
            workspace_id, NotificationPreferencesRecord(workspace_id)
        )

    async def ensure_profile(self, user_id: UUID, email: str | None) -> ProfileRecord:
        profile = self.profiles.get(user_id)
        if profile is None:
            profile = ProfileRecord(id=user_id, email=email)
            self.profiles[user_id] = profile
        elif email and not profile.email:
            profile.email = email
            profile.updated_at = utcnow()
        return profile

    async def update_profile(self, user_id: UUID, fields: dict[str, str]) -> ProfileRecord:
        profile = await self.ensure_profile(user_id, None)
        for key, value in fields.items():
            if value is not None and hasattr(profile, key):
                setattr(profile, key, value)
        profile.updated_at = utcnow()
        return profile

    async def get_profile_by_handle(self, canonical_handle: str) -> ProfileRecord | None:
        for profile in self.profiles.values():
            if profile.handle and profile.handle.strip().lower() == canonical_handle:
                return profile
        return None

    async def ensure_workspace(self, user_id: UUID) -> WorkspaceRecord:
        for workspace in self.workspaces.values():
            if workspace.owner_user_id == user_id:
                self._ensure_singletons(workspace.id)
                return workspace
        workspace = WorkspaceRecord(id=new_id(), owner_user_id=user_id)
        self.workspaces[workspace.id] = workspace
        self.members[workspace.id] = {user_id}
        self._ensure_singletons(workspace.id)
        return workspace

    async def get_workspace_for_user(
        self, workspace_id: UUID, user_id: UUID
    ) -> WorkspaceRecord | None:
        workspace = self.workspaces.get(workspace_id)
        if workspace is None or user_id not in self.members.get(workspace_id, set()):
            return None
        self._ensure_singletons(workspace_id)
        return workspace

    def _bundle(self, post: PostRecord) -> PostBundle:
        versions = [
            version
            for (post_id, _), version in self.versions.items()
            if post_id == post.id
        ]
        versions.sort(key=lambda item: item.platform)
        return PostBundle(
            post=post,
            versions=versions,
            media_asset_ids=list(self.post_media.get(post.id, [])),
        )

    async def list_campaigns(self, workspace_id: UUID) -> list[CampaignRecord]:
        return sorted(
            [c for c in self.campaigns.values() if c.workspace_id == workspace_id],
            key=lambda item: item.created_at,
        )

    async def create_campaign(self, campaign: CampaignRecord) -> CampaignRecord:
        self.campaigns[campaign.id] = campaign
        return campaign

    async def get_campaign(
        self, workspace_id: UUID, campaign_id: UUID
    ) -> CampaignRecord | None:
        campaign = self.campaigns.get(campaign_id)
        if campaign is None or campaign.workspace_id != workspace_id:
            return None
        return campaign

    async def update_campaign(
        self, workspace_id: UUID, campaign_id: UUID, fields: dict[str, str]
    ) -> CampaignRecord | None:
        campaign = await self.get_campaign(workspace_id, campaign_id)
        if campaign is None:
            return None
        for key, value in fields.items():
            if value is not None and hasattr(campaign, key):
                setattr(campaign, key, value)
        campaign.updated_at = utcnow()
        return campaign

    async def delete_campaign(self, workspace_id: UUID, campaign_id: UUID) -> bool:
        campaign = await self.get_campaign(workspace_id, campaign_id)
        if campaign is None:
            return False
        for post in self.posts.values():
            if post.campaign_id == campaign_id:
                post.campaign_id = None
        del self.campaigns[campaign_id]
        return True

    async def list_posts(self, workspace_id: UUID) -> list[PostBundle]:
        posts = [p for p in self.posts.values() if p.workspace_id == workspace_id]
        posts.sort(key=lambda item: item.updated_at, reverse=True)
        return [self._bundle(post) for post in posts]

    async def get_post(self, workspace_id: UUID, post_id: UUID) -> PostBundle | None:
        post = self.posts.get(post_id)
        if post is None or post.workspace_id != workspace_id:
            return None
        return self._bundle(post)

    async def create_post(
        self,
        post: PostRecord,
        versions: list[PostVersionRecord],
        media_asset_ids: list[UUID],
    ) -> PostBundle:
        self.posts[post.id] = post
        for version in versions:
            self.versions[(version.post_id, version.platform)] = version
        self.post_media[post.id] = list(media_asset_ids)
        return self._bundle(post)

    async def update_post(
        self,
        workspace_id: UUID,
        post_id: UUID,
        fields: dict[str, Any],
        versions: list[PostVersionRecord] | None,
        media_asset_ids: list[UUID] | None,
    ) -> PostBundle | None:
        bundle = await self.get_post(workspace_id, post_id)
        if bundle is None:
            return None
        post = bundle.post
        for key, value in fields.items():
            if hasattr(post, key):
                setattr(post, key, value)
        post.updated_at = utcnow()
        if versions is not None:
            incoming_platforms = {version.platform for version in versions}
            for version_key in list(self.versions):
                if version_key[0] == post_id and version_key[1] not in incoming_platforms:
                    del self.versions[version_key]
            for version in versions:
                existing = self.versions.get((post_id, version.platform))
                if existing is None:
                    self.versions[(post_id, version.platform)] = version
                else:
                    apply_version_edit(existing, version.content_text)
        if media_asset_ids is not None:
            self.post_media[post_id] = list(media_asset_ids)
        return self._bundle(post)

    async def delete_post(self, workspace_id: UUID, post_id: UUID) -> bool:
        bundle = await self.get_post(workspace_id, post_id)
        if bundle is None:
            return False
        del self.posts[post_id]
        self.versions = {
            key: value for key, value in self.versions.items() if key[0] != post_id
        }
        self.post_media.pop(post_id, None)
        return True

    def _find_version(
        self, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRecord | None:
        version = self.versions.get((post_id, platform))
        if version is None or version.workspace_id != workspace_id:
            return None
        return version

    async def approve_version(
        self, workspace_id: UUID, post_id: UUID, platform: str, user_id: UUID
    ) -> PostVersionRecord | None:
        version = self._find_version(workspace_id, post_id, platform)
        if version is None:
            return None
        now = utcnow()
        version.approved_at = now
        version.approved_text_snapshot = version.content_text
        version.approved_by = user_id
        version.updated_at = now
        if version.status != "scheduled":
            version.status = "approved"
        return version

    async def unapprove_version(
        self, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRecord | None:
        version = self._find_version(workspace_id, post_id, platform)
        if version is None:
            return None
        version.approved_at = None
        version.approved_text_snapshot = None
        version.approved_by = None
        version.scheduled_for = None
        version.status = "draft"
        version.updated_at = utcnow()
        return version

    async def schedule_version(
        self, workspace_id: UUID, post_id: UUID, platform: str, scheduled_for: datetime
    ) -> PostVersionRecord | None:
        version = self._find_version(workspace_id, post_id, platform)
        if version is None:
            return None
        version.scheduled_for = scheduled_for
        version.status = "scheduled"
        version.updated_at = utcnow()
        return version

    async def unschedule_version(
        self, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRecord | None:
        version = self._find_version(workspace_id, post_id, platform)
        if version is None:
            return None
        version.scheduled_for = None
        version.status = "approved" if version.approved_at else "draft"
        version.updated_at = utcnow()
        return version

    async def list_scheduled_versions(
        self, workspace_id: UUID, start: datetime | None, end: datetime | None
    ) -> list[PostVersionRecord]:
        versions = [
            version
            for version in self.versions.values()
            if version.workspace_id == workspace_id
            and version.status == "scheduled"
            and version.scheduled_for is not None
        ]
        if start is not None:
            versions = [v for v in versions if v.scheduled_for and v.scheduled_for >= start]
        if end is not None:
            versions = [v for v in versions if v.scheduled_for and v.scheduled_for <= end]
        return sorted(versions, key=lambda item: item.scheduled_for or utcnow())

    async def get_persona(self, workspace_id: UUID) -> PersonaSettingsRecord:
        self._ensure_singletons(workspace_id)
        return self.persona_settings[workspace_id]

    async def update_persona(
        self, workspace_id: UUID, fields: dict[str, str]
    ) -> PersonaSettingsRecord:
        persona = await self.get_persona(workspace_id)
        for key, value in fields.items():
            if value is not None and hasattr(persona, key):
                setattr(persona, key, value)
        persona.updated_at = utcnow()
        return persona

    async def list_memories(self, workspace_id: UUID) -> list[PersonaMemoryRecord]:
        return sorted(
            [m for m in self.memories.values() if m.workspace_id == workspace_id],
            key=lambda item: item.updated_at,
            reverse=True,
        )

    async def create_memory(self, memory: PersonaMemoryRecord) -> PersonaMemoryRecord:
        self.memories[memory.id] = memory
        return memory

    async def get_memory(
        self, workspace_id: UUID, memory_id: UUID
    ) -> PersonaMemoryRecord | None:
        memory = self.memories.get(memory_id)
        if memory is None or memory.workspace_id != workspace_id:
            return None
        return memory

    async def update_memory(
        self, workspace_id: UUID, memory_id: UUID, fields: dict[str, Any]
    ) -> PersonaMemoryRecord | None:
        memory = await self.get_memory(workspace_id, memory_id)
        if memory is None:
            return None
        for key, value in fields.items():
            if value is not None and hasattr(memory, key):
                setattr(memory, key, value)
        memory.updated_at = utcnow()
        return memory

    async def delete_memory(self, workspace_id: UUID, memory_id: UUID) -> bool:
        memory = await self.get_memory(workspace_id, memory_id)
        if memory is None:
            return False
        del self.memories[memory_id]
        return True

    async def list_suggestions(
        self, workspace_id: UUID, pending_only: bool = True
    ) -> list[PersonaSuggestionRecord]:
        suggestions = [
            s for s in self.suggestions.values() if s.workspace_id == workspace_id
        ]
        if pending_only:
            suggestions = [s for s in suggestions if s.status == "pending"]
        return sorted(suggestions, key=lambda item: item.created_at)

    async def create_suggestion(
        self, suggestion: PersonaSuggestionRecord
    ) -> PersonaSuggestionRecord:
        self.suggestions[suggestion.id] = suggestion
        return suggestion

    async def get_suggestion(
        self, workspace_id: UUID, suggestion_id: UUID
    ) -> PersonaSuggestionRecord | None:
        suggestion = self.suggestions.get(suggestion_id)
        if suggestion is None or suggestion.workspace_id != workspace_id:
            return None
        return suggestion

    async def update_suggestion_status(
        self, workspace_id: UUID, suggestion_id: UUID, status: str
    ) -> PersonaSuggestionRecord | None:
        suggestion = await self.get_suggestion(workspace_id, suggestion_id)
        if suggestion is None:
            return None
        suggestion.status = status
        suggestion.updated_at = utcnow()
        return suggestion

    async def reset_persona(self, workspace_id: UUID) -> None:
        self.persona_settings[workspace_id] = PersonaSettingsRecord(workspace_id)
        self.memories = {
            key: value
            for key, value in self.memories.items()
            if value.workspace_id != workspace_id
        }
        self.suggestions = {
            key: value
            for key, value in self.suggestions.items()
            if value.workspace_id != workspace_id
        }

    async def get_consent(self, workspace_id: UUID) -> LearningConsentRecord:
        self._ensure_singletons(workspace_id)
        return self.consent[workspace_id]

    async def update_consent(
        self, workspace_id: UUID, fields: dict[str, bool]
    ) -> LearningConsentRecord:
        consent = await self.get_consent(workspace_id)
        for key, value in fields.items():
            if value is not None and hasattr(consent, key):
                setattr(consent, key, bool(value))
        consent.updated_at = utcnow()
        return consent

    async def get_brand_profile(self, workspace_id: UUID) -> BrandProfileRecord:
        self._ensure_singletons(workspace_id)
        return self.brand_profiles[workspace_id]

    async def update_brand_profile(
        self, workspace_id: UUID, fields: dict[str, Any]
    ) -> BrandProfileRecord:
        brand = await self.get_brand_profile(workspace_id)
        for key, value in fields.items():
            if value is not None and hasattr(brand, key):
                setattr(brand, key, value)
        brand.updated_at = utcnow()
        return brand

    async def list_brand_resources(self, workspace_id: UUID) -> list[BrandResourceRecord]:
        return sorted(
            [r for r in self.brand_resources.values() if r.workspace_id == workspace_id],
            key=lambda item: item.added_at,
        )

    async def create_brand_resource(
        self, resource: BrandResourceRecord
    ) -> BrandResourceRecord:
        self.brand_resources[resource.id] = resource
        return resource

    async def delete_brand_resource(self, workspace_id: UUID, resource_id: UUID) -> bool:
        resource = self.brand_resources.get(resource_id)
        if resource is None or resource.workspace_id != workspace_id:
            return False
        del self.brand_resources[resource_id]
        return True

    async def list_brand_examples(self, workspace_id: UUID) -> list[BrandExampleRecord]:
        return sorted(
            [e for e in self.brand_examples.values() if e.workspace_id == workspace_id],
            key=lambda item: item.added_at,
        )

    async def create_brand_example(
        self, example: BrandExampleRecord
    ) -> BrandExampleRecord:
        self.brand_examples[example.id] = example
        return example

    async def delete_brand_example(self, workspace_id: UUID, example_id: UUID) -> bool:
        example = self.brand_examples.get(example_id)
        if example is None or example.workspace_id != workspace_id:
            return False
        del self.brand_examples[example_id]
        return True

    async def list_media(self, workspace_id: UUID) -> list[MediaAssetRecord]:
        return sorted(
            [m for m in self.media.values() if m.workspace_id == workspace_id],
            key=lambda item: item.created_at,
            reverse=True,
        )

    async def create_media(self, asset: MediaAssetRecord) -> MediaAssetRecord:
        self.media[asset.id] = asset
        return asset

    async def get_media(
        self, workspace_id: UUID, media_id: UUID
    ) -> MediaAssetRecord | None:
        asset = self.media.get(media_id)
        if asset is None or asset.workspace_id != workspace_id:
            return None
        return asset

    async def delete_media(self, workspace_id: UUID, media_id: UUID) -> bool:
        asset = await self.get_media(workspace_id, media_id)
        if asset is None:
            return False
        del self.media[media_id]
        for post_id, ids in list(self.post_media.items()):
            self.post_media[post_id] = [item for item in ids if item != media_id]
        return True

    async def list_connections(self, workspace_id: UUID) -> list[ConnectionRecord]:
        return sorted(
            [c for c in self.connections.values() if c.workspace_id == workspace_id],
            key=lambda item: (item.kind, item.provider),
        )

    async def create_notification(
        self, notification: NotificationRecord
    ) -> NotificationRecord:
        self.notifications[notification.id] = notification
        return notification

    async def list_notifications(self, workspace_id: UUID) -> list[NotificationRecord]:
        return sorted(
            [n for n in self.notifications.values() if n.workspace_id == workspace_id],
            key=lambda item: item.created_at,
            reverse=True,
        )

    async def mark_notification_read(
        self, workspace_id: UUID, notification_id: UUID
    ) -> NotificationRecord | None:
        notification = self.notifications.get(notification_id)
        if notification is None or notification.workspace_id != workspace_id:
            return None
        notification.read_at = utcnow()
        return notification

    async def mark_all_notifications_read(self, workspace_id: UUID) -> int:
        count = 0
        for notification in self.notifications.values():
            if notification.workspace_id == workspace_id and notification.read_at is None:
                notification.read_at = utcnow()
                count += 1
        return count

    async def get_notification_preferences(
        self, workspace_id: UUID
    ) -> NotificationPreferencesRecord:
        self._ensure_singletons(workspace_id)
        return self.notification_prefs[workspace_id]

    async def update_notification_preferences(
        self, workspace_id: UUID, fields: dict[str, bool]
    ) -> NotificationPreferencesRecord:
        prefs = await self.get_notification_preferences(workspace_id)
        for key, value in fields.items():
            if value is not None and hasattr(prefs, key):
                setattr(prefs, key, bool(value))
        prefs.updated_at = utcnow()
        return prefs
