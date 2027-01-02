from __future__ import annotations

import time
from datetime import datetime
from typing import Any
from uuid import UUID

from sqlalchemy import delete, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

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
from app.db.repository import PostBundle, apply_version_edit
from app.models.entities import BrandProfile as BrandProfileRow
from app.models.entities import BrandResource as BrandResourceRow
from app.models.entities import BrandWritingExample as BrandExampleRow
from app.models.entities import Campaign as CampaignRow
from app.models.entities import Connection as ConnectionRow
from app.models.entities import LearningConsent as LearningConsentRow
from app.models.entities import MediaAsset as MediaAssetRow
from app.models.entities import Notification as NotificationRow
from app.models.entities import NotificationPreferences as NotificationPreferencesRow
from app.models.entities import PersonaMemory as PersonaMemoryRow
from app.models.entities import PersonaSettings as PersonaSettingsRow
from app.models.entities import PersonaSuggestion as PersonaSuggestionRow
from app.models.entities import Post as PostRow
from app.models.entities import PostMediaLink as PostMediaLinkRow
from app.models.entities import PostVersion as PostVersionRow
from app.models.entities import Profile as ProfileRow
from app.models.entities import Workspace as WorkspaceRow
from app.models.entities import WorkspaceMember as WorkspaceMemberRow


def _profile(row: ProfileRow) -> ProfileRecord:
    return ProfileRecord(
        id=row.id,
        display_name=row.display_name,
        handle=row.handle,
        bio=row.bio,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def _workspace(row: WorkspaceRow) -> WorkspaceRecord:
    return WorkspaceRecord(
        id=row.id,
        owner_user_id=row.owner_user_id,
        name=row.name,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def _campaign(row: CampaignRow) -> CampaignRecord:
    return CampaignRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        title=row.title,
        central_message=row.central_message,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def _post(row: PostRow) -> PostRecord:
    return PostRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        campaign_id=row.campaign_id,
        workflow=row.workflow,
        title=row.title,
        original_text=row.original_text,
        source_text=row.source_text,
        audience_or_goal=row.audience_or_goal,
        tone_or_format=row.tone_or_format,
        use_writing_voice=row.use_writing_voice,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def _version(row: PostVersionRow) -> PostVersionRecord:
    return PostVersionRecord(
        id=row.id,
        post_id=row.post_id,
        workspace_id=row.workspace_id,
        platform=row.platform,
        content_text=row.content_text,
        status=row.status,
        approved_at=row.approved_at,
        approved_text_snapshot=row.approved_text_snapshot,
        approved_by=row.approved_by,
        scheduled_for=row.scheduled_for,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def _persona(row: PersonaSettingsRow) -> PersonaSettingsRecord:
    return PersonaSettingsRecord(
        workspace_id=row.workspace_id,
        tone_style=row.tone_style,
        writing_notes=row.writing_notes,
        avoid_phrases=row.avoid_phrases,
        updated_at=row.updated_at,
    )


def _memory(row: PersonaMemoryRow) -> PersonaMemoryRecord:
    return PersonaMemoryRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        category=row.category,
        text=row.text,
        source=row.source,
        confidence=row.confidence,
        evidence=row.evidence,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def _suggestion(row: PersonaSuggestionRow) -> PersonaSuggestionRecord:
    return PersonaSuggestionRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        category=row.category,
        text=row.text,
        source=row.source,
        confidence=row.confidence,
        status=row.status,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def _consent(row: LearningConsentRow) -> LearningConsentRecord:
    return LearningConsentRecord(
        workspace_id=row.workspace_id,
        personal_learning=row.personal_learning,
        collective_learning=row.collective_learning,
        updated_at=row.updated_at,
    )


def _brand(row: BrandProfileRow) -> BrandProfileRecord:
    return BrandProfileRecord(
        workspace_id=row.workspace_id,
        brand_name=row.brand_name,
        identity_summary=row.identity_summary,
        brand_voice=row.brand_voice,
        target_audience=row.target_audience,
        platform_preferences=row.platform_preferences or {},
        updated_at=row.updated_at,
    )


def _resource(row: BrandResourceRow) -> BrandResourceRecord:
    return BrandResourceRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        label=row.label,
        value=row.value,
        added_at=row.added_at,
    )


def _example(row: BrandExampleRow) -> BrandExampleRecord:
    return BrandExampleRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        title=row.title,
        text=row.text,
        added_at=row.added_at,
    )


def _media(row: MediaAssetRow) -> MediaAssetRecord:
    return MediaAssetRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        storage_path=row.storage_path,
        original_filename=row.original_filename,
        kind=row.kind,
        mime_type=row.mime_type,
        size_bytes=row.size_bytes,
        source=row.source,
        created_at=row.created_at,
    )


def _connection(row: ConnectionRow) -> ConnectionRecord:
    return ConnectionRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        provider=row.provider,
        kind=row.kind,
        account_label=row.account_label,
        status=row.status,
        granted_scopes=row.granted_scopes or [],
        updated_at=row.updated_at,
    )


def _notification(row: NotificationRow) -> NotificationRecord:
    return NotificationRecord(
        id=row.id,
        workspace_id=row.workspace_id,
        type=row.type,
        title=row.title,
        body=row.body,
        target_route=row.target_route,
        read_at=row.read_at,
        created_at=row.created_at,
    )


def _notification_prefs(row: NotificationPreferencesRow) -> NotificationPreferencesRecord:
    return NotificationPreferencesRecord(
        workspace_id=row.workspace_id,
        approval_reminders=row.approval_reminders,
        schedule_updates=row.schedule_updates,
        account_alerts=row.account_alerts,
        updated_at=row.updated_at,
    )


class SqlAlchemyWorkspaceRepository:
    def __init__(self, session_factory: async_sessionmaker[AsyncSession]) -> None:
        self.sessions = session_factory
        # Workspaces whose singleton rows are known to exist and memberships
        # verified very recently. These fast paths remove several
        # cross-region DB round trips from every request; entry expiry is
        # short, and ensure_workspace always re-verifies on creation.
        self._ensured_workspaces: set[UUID] = set()
        self._membership_cache: dict[tuple[UUID, UUID], float] = {}

    async def ping(self) -> None:
        async with self.sessions() as session:
            await session.execute(select(func.now()))

    async def _ensure_singletons(self, session: AsyncSession, workspace_id: UUID) -> None:
        if workspace_id in self._ensured_workspaces:
            return
        persona_exists = await session.scalar(
            select(PersonaSettingsRow.id).where(
                PersonaSettingsRow.workspace_id == workspace_id
            )
        )
        if persona_exists is None:
            session.add(PersonaSettingsRow(id=new_id(), workspace_id=workspace_id))
        consent_exists = await session.scalar(
            select(LearningConsentRow.workspace_id).where(
                LearningConsentRow.workspace_id == workspace_id
            )
        )
        if consent_exists is None:
            session.add(LearningConsentRow(workspace_id=workspace_id))
        brand_exists = await session.scalar(
            select(BrandProfileRow.id).where(
                BrandProfileRow.workspace_id == workspace_id
            )
        )
        if brand_exists is None:
            session.add(BrandProfileRow(id=new_id(), workspace_id=workspace_id))
        prefs_exists = await session.scalar(
            select(NotificationPreferencesRow.workspace_id).where(
                NotificationPreferencesRow.workspace_id == workspace_id
            )
        )
        if prefs_exists is None:
            session.add(NotificationPreferencesRow(workspace_id=workspace_id))
        await session.flush()
        self._ensured_workspaces.add(workspace_id)

    async def ensure_profile(self, user_id: UUID, email: str | None) -> ProfileRecord:
        async with self.sessions() as session:
            row = await session.get(ProfileRow, user_id)
            if row is None:
                row = ProfileRow(id=user_id)
            if email and not row.display_name:
                row.display_name = ""
            session.add(row)
            await session.commit()
            await session.refresh(row)
            record = _profile(row)
            record.email = email
            return record

    async def update_profile(self, user_id: UUID, fields: dict[str, str]) -> ProfileRecord:
        async with self.sessions() as session:
            row = await session.get(ProfileRow, user_id)
            if row is None:
                row = ProfileRow(id=user_id)
                session.add(row)
            for key, value in fields.items():
                if value is not None and hasattr(row, key):
                    setattr(row, key, value)
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _profile(row)

    async def get_profile_by_handle(self, canonical_handle: str) -> ProfileRecord | None:
        async with self.sessions() as session:
            row = await session.scalar(
                select(ProfileRow)
                .where(func.lower(ProfileRow.handle) == canonical_handle)
                .limit(1)
            )
            return _profile(row) if row is not None else None

    async def ensure_workspace(self, user_id: UUID) -> WorkspaceRecord:
        async with self.sessions() as session:
            row = await session.scalar(
                select(WorkspaceRow)
                .where(WorkspaceRow.owner_user_id == user_id)
                .order_by(WorkspaceRow.created_at)
            )
            if row is None:
                row = WorkspaceRow(id=new_id(), owner_user_id=user_id)
                session.add(row)
                await session.flush()
                session.add(
                    WorkspaceMemberRow(workspace_id=row.id, user_id=user_id, role="owner")
                )
            await self._ensure_singletons(session, row.id)
            await session.commit()
            await session.refresh(row)
            return _workspace(row)

    async def get_workspace_for_user(
        self, workspace_id: UUID, user_id: UUID
    ) -> WorkspaceRecord | None:
        cache_key = (user_id, workspace_id)
        now = time.monotonic()
        member_cached = self._membership_cache.get(cache_key, 0.0) > now
        async with self.sessions() as session:
            if member_cached:
                row = await session.get(WorkspaceRow, workspace_id)
                if row is None:
                    return None
                return _workspace(row)
            member = await session.scalar(
                select(WorkspaceMemberRow.user_id)
                .join(
                    WorkspaceRow,
                    WorkspaceRow.id == WorkspaceMemberRow.workspace_id,
                )
                .where(
                    WorkspaceMemberRow.workspace_id == workspace_id,
                    WorkspaceMemberRow.user_id == user_id,
                )
            )
            if member is None:
                return None
            row = await session.get(WorkspaceRow, workspace_id)
            if row is None:
                return None
            await self._ensure_singletons(session, workspace_id)
            await session.commit()
            self._membership_cache[cache_key] = now + 60
            return _workspace(row)

    async def list_campaigns(self, workspace_id: UUID) -> list[CampaignRecord]:
        async with self.sessions() as session:
            rows = await session.scalars(
                select(CampaignRow)
                .where(CampaignRow.workspace_id == workspace_id)
                .order_by(CampaignRow.created_at)
            )
            return [_campaign(row) for row in rows]

    async def create_campaign(self, campaign: CampaignRecord) -> CampaignRecord:
        async with self.sessions() as session:
            row = CampaignRow(
                id=campaign.id,
                workspace_id=campaign.workspace_id,
                title=campaign.title,
                central_message=campaign.central_message,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return _campaign(row)

    async def get_campaign(
        self, workspace_id: UUID, campaign_id: UUID
    ) -> CampaignRecord | None:
        async with self.sessions() as session:
            row = await session.get(CampaignRow, campaign_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            return _campaign(row)

    async def update_campaign(
        self, workspace_id: UUID, campaign_id: UUID, fields: dict[str, str]
    ) -> CampaignRecord | None:
        async with self.sessions() as session:
            row = await session.get(CampaignRow, campaign_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            for key, value in fields.items():
                if value is not None and hasattr(row, key):
                    setattr(row, key, value)
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _campaign(row)

    async def delete_campaign(self, workspace_id: UUID, campaign_id: UUID) -> bool:
        async with self.sessions() as session:
            row = await session.get(CampaignRow, campaign_id)
            if row is None or row.workspace_id != workspace_id:
                return False
            await session.execute(
                update(PostRow)
                .where(PostRow.campaign_id == campaign_id)
                .values(campaign_id=None)
            )
            await session.delete(row)
            await session.commit()
            return True

    async def _bundle_for_session(
        self, session: AsyncSession, post: PostRow
    ) -> PostBundle:
        versions = list(
            await session.scalars(
                select(PostVersionRow)
                .where(PostVersionRow.post_id == post.id)
                .order_by(PostVersionRow.platform)
            )
        )
        links = list(
            await session.scalars(
                select(PostMediaLinkRow.media_asset_id)
                .where(PostMediaLinkRow.post_id == post.id)
                .order_by(PostMediaLinkRow.sort_order)
            )
        )
        return PostBundle(
            post=_post(post),
            versions=[_version(row) for row in versions],
            media_asset_ids=list(links),
        )

    async def list_posts(self, workspace_id: UUID) -> list[PostBundle]:
        async with self.sessions() as session:
            rows = list(
                await session.scalars(
                    select(PostRow)
                    .where(PostRow.workspace_id == workspace_id)
                    .order_by(PostRow.updated_at.desc())
                )
            )
            return [await self._bundle_for_session(session, row) for row in rows]

    async def get_post(self, workspace_id: UUID, post_id: UUID) -> PostBundle | None:
        async with self.sessions() as session:
            row = await session.get(PostRow, post_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            return await self._bundle_for_session(session, row)

    async def create_post(
        self,
        post: PostRecord,
        versions: list[PostVersionRecord],
        media_asset_ids: list[UUID],
    ) -> PostBundle:
        async with self.sessions() as session:
            row = PostRow(
                id=post.id,
                workspace_id=post.workspace_id,
                campaign_id=post.campaign_id,
                workflow=post.workflow,
                title=post.title,
                original_text=post.original_text,
                source_text=post.source_text,
                audience_or_goal=post.audience_or_goal,
                tone_or_format=post.tone_or_format,
                use_writing_voice=post.use_writing_voice,
            )
            session.add(row)
            await session.flush()
            for version in versions:
                session.add(
                    PostVersionRow(
                        id=version.id,
                        post_id=version.post_id,
                        workspace_id=version.workspace_id,
                        platform=version.platform,
                        content_text=version.content_text,
                        status=version.status,
                        approved_at=version.approved_at,
                        approved_text_snapshot=version.approved_text_snapshot,
                        approved_by=version.approved_by,
                        scheduled_for=version.scheduled_for,
                    )
                )
            for index, media_id in enumerate(media_asset_ids):
                session.add(
                    PostMediaLinkRow(post_id=post.id, media_asset_id=media_id, sort_order=index)
                )
            await session.commit()
            await session.refresh(row)
            return await self._bundle_for_session(session, row)

    async def update_post(
        self,
        workspace_id: UUID,
        post_id: UUID,
        fields: dict[str, Any],
        versions: list[PostVersionRecord] | None,
        media_asset_ids: list[UUID] | None,
    ) -> PostBundle | None:
        async with self.sessions() as session:
            row = await session.get(PostRow, post_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            for key, value in fields.items():
                if hasattr(row, key):
                    setattr(row, key, value)
            row.updated_at = utcnow()
            if versions is not None:
                existing_rows = list(
                    await session.scalars(
                        select(PostVersionRow).where(PostVersionRow.post_id == post_id)
                    )
                )
                existing_by_platform = {item.platform: item for item in existing_rows}
                incoming_platforms = {item.platform for item in versions}
                for platform, existing in list(existing_by_platform.items()):
                    if platform not in incoming_platforms:
                        await session.delete(existing)
                for incoming in versions:
                    existing_row = existing_by_platform.get(incoming.platform)
                    if existing_row is None:
                        session.add(
                            PostVersionRow(
                                id=incoming.id,
                                post_id=post_id,
                                workspace_id=workspace_id,
                                platform=incoming.platform,
                                content_text=incoming.content_text,
                            )
                        )
                    else:
                        record = _version(existing_row)
                        apply_version_edit(record, incoming.content_text)
                        existing_row.content_text = record.content_text
                        existing_row.status = record.status
                        existing_row.approved_at = record.approved_at
                        existing_row.approved_text_snapshot = record.approved_text_snapshot
                        existing_row.approved_by = record.approved_by
                        existing_row.scheduled_for = record.scheduled_for
                        existing_row.updated_at = record.updated_at
            if media_asset_ids is not None:
                await session.execute(
                    delete(PostMediaLinkRow).where(PostMediaLinkRow.post_id == post_id)
                )
                for index, media_id in enumerate(media_asset_ids):
                    session.add(
                        PostMediaLinkRow(
                            post_id=post_id, media_asset_id=media_id, sort_order=index
                        )
                    )
            await session.commit()
            await session.refresh(row)
            return await self._bundle_for_session(session, row)

    async def delete_post(self, workspace_id: UUID, post_id: UUID) -> bool:
        async with self.sessions() as session:
            row = await session.get(PostRow, post_id)
            if row is None or row.workspace_id != workspace_id:
                return False
            await session.delete(row)
            await session.commit()
            return True

    async def _get_version_row(
        self, session: AsyncSession, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRow | None:
        return await session.scalar(
            select(PostVersionRow).where(
                PostVersionRow.workspace_id == workspace_id,
                PostVersionRow.post_id == post_id,
                PostVersionRow.platform == platform,
            )
        )

    async def approve_version(
        self, workspace_id: UUID, post_id: UUID, platform: str, user_id: UUID
    ) -> PostVersionRecord | None:
        async with self.sessions() as session:
            row = await self._get_version_row(session, workspace_id, post_id, platform)
            if row is None:
                return None
            now = utcnow()
            row.approved_at = now
            row.approved_text_snapshot = row.content_text
            row.approved_by = user_id
            row.status = "approved" if row.status != "scheduled" else row.status
            row.updated_at = now
            await session.commit()
            await session.refresh(row)
            return _version(row)

    async def unapprove_version(
        self, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRecord | None:
        async with self.sessions() as session:
            row = await self._get_version_row(session, workspace_id, post_id, platform)
            if row is None:
                return None
            row.approved_at = None
            row.approved_text_snapshot = None
            row.approved_by = None
            row.scheduled_for = None
            row.status = "draft"
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _version(row)

    async def schedule_version(
        self, workspace_id: UUID, post_id: UUID, platform: str, scheduled_for: datetime
    ) -> PostVersionRecord | None:
        async with self.sessions() as session:
            row = await self._get_version_row(session, workspace_id, post_id, platform)
            if row is None:
                return None
            row.scheduled_for = scheduled_for
            row.status = "scheduled"
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _version(row)

    async def unschedule_version(
        self, workspace_id: UUID, post_id: UUID, platform: str
    ) -> PostVersionRecord | None:
        async with self.sessions() as session:
            row = await self._get_version_row(session, workspace_id, post_id, platform)
            if row is None:
                return None
            row.scheduled_for = None
            row.status = "approved" if row.approved_at else "draft"
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _version(row)

    async def list_scheduled_versions(
        self, workspace_id: UUID, start: datetime | None, end: datetime | None
    ) -> list[PostVersionRecord]:
        async with self.sessions() as session:
            query = select(PostVersionRow).where(
                PostVersionRow.workspace_id == workspace_id,
                PostVersionRow.status == "scheduled",
                PostVersionRow.scheduled_for.is_not(None),
            )
            if start is not None:
                query = query.where(PostVersionRow.scheduled_for >= start)
            if end is not None:
                query = query.where(PostVersionRow.scheduled_for <= end)
            rows = await session.scalars(query.order_by(PostVersionRow.scheduled_for))
            return [_version(row) for row in rows]

    async def get_persona(self, workspace_id: UUID) -> PersonaSettingsRecord:
        async with self.sessions() as session:
            await self._ensure_singletons(session, workspace_id)
            row = await session.scalar(
                select(PersonaSettingsRow).where(
                    PersonaSettingsRow.workspace_id == workspace_id
                )
            )
            await session.commit()
            assert row is not None
            return _persona(row)

    async def update_persona(
        self, workspace_id: UUID, fields: dict[str, str]
    ) -> PersonaSettingsRecord:
        async with self.sessions() as session:
            await self._ensure_singletons(session, workspace_id)
            row = await session.scalar(
                select(PersonaSettingsRow).where(
                    PersonaSettingsRow.workspace_id == workspace_id
                )
            )
            assert row is not None
            for key, value in fields.items():
                if value is not None and hasattr(row, key):
                    setattr(row, key, value)
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _persona(row)

    async def list_memories(self, workspace_id: UUID) -> list[PersonaMemoryRecord]:
        async with self.sessions() as session:
            rows = await session.scalars(
                select(PersonaMemoryRow)
                .where(PersonaMemoryRow.workspace_id == workspace_id)
                .order_by(PersonaMemoryRow.updated_at.desc())
            )
            return [_memory(row) for row in rows]

    async def create_memory(self, memory: PersonaMemoryRecord) -> PersonaMemoryRecord:
        async with self.sessions() as session:
            row = PersonaMemoryRow(
                id=memory.id,
                workspace_id=memory.workspace_id,
                category=memory.category,
                text=memory.text,
                source=memory.source,
                confidence=memory.confidence,
                evidence=memory.evidence,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return _memory(row)

    async def get_memory(
        self, workspace_id: UUID, memory_id: UUID
    ) -> PersonaMemoryRecord | None:
        async with self.sessions() as session:
            row = await session.get(PersonaMemoryRow, memory_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            return _memory(row)

    async def update_memory(
        self, workspace_id: UUID, memory_id: UUID, fields: dict[str, Any]
    ) -> PersonaMemoryRecord | None:
        async with self.sessions() as session:
            row = await session.get(PersonaMemoryRow, memory_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            for key, value in fields.items():
                if value is not None and hasattr(row, key):
                    setattr(row, key, value)
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _memory(row)

    async def delete_memory(self, workspace_id: UUID, memory_id: UUID) -> bool:
        async with self.sessions() as session:
            row = await session.get(PersonaMemoryRow, memory_id)
            if row is None or row.workspace_id != workspace_id:
                return False
            await session.delete(row)
            await session.commit()
            return True

    async def list_suggestions(
        self, workspace_id: UUID, pending_only: bool = True
    ) -> list[PersonaSuggestionRecord]:
        async with self.sessions() as session:
            query = select(PersonaSuggestionRow).where(
                PersonaSuggestionRow.workspace_id == workspace_id
            )
            if pending_only:
                query = query.where(PersonaSuggestionRow.status == "pending")
            rows = await session.scalars(query.order_by(PersonaSuggestionRow.created_at))
            return [_suggestion(row) for row in rows]

    async def create_suggestion(
        self, suggestion: PersonaSuggestionRecord
    ) -> PersonaSuggestionRecord:
        async with self.sessions() as session:
            row = PersonaSuggestionRow(
                id=suggestion.id,
                workspace_id=suggestion.workspace_id,
                category=suggestion.category,
                text=suggestion.text,
                source=suggestion.source,
                confidence=suggestion.confidence,
                status=suggestion.status,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return _suggestion(row)

    async def get_suggestion(
        self, workspace_id: UUID, suggestion_id: UUID
    ) -> PersonaSuggestionRecord | None:
        async with self.sessions() as session:
            row = await session.get(PersonaSuggestionRow, suggestion_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            return _suggestion(row)

    async def update_suggestion_status(
        self, workspace_id: UUID, suggestion_id: UUID, status: str
    ) -> PersonaSuggestionRecord | None:
        async with self.sessions() as session:
            row = await session.get(PersonaSuggestionRow, suggestion_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            row.status = status
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _suggestion(row)

    async def reset_persona(self, workspace_id: UUID) -> None:
        async with self.sessions() as session:
            await session.execute(
                delete(PersonaMemoryRow).where(
                    PersonaMemoryRow.workspace_id == workspace_id
                )
            )
            await session.execute(
                delete(PersonaSuggestionRow).where(
                    PersonaSuggestionRow.workspace_id == workspace_id
                )
            )
            row = await session.scalar(
                select(PersonaSettingsRow).where(
                    PersonaSettingsRow.workspace_id == workspace_id
                )
            )
            if row is not None:
                row.tone_style = ""
                row.writing_notes = ""
                row.avoid_phrases = ""
                row.updated_at = utcnow()
            await session.commit()

    async def get_consent(self, workspace_id: UUID) -> LearningConsentRecord:
        async with self.sessions() as session:
            await self._ensure_singletons(session, workspace_id)
            row = await session.get(LearningConsentRow, workspace_id)
            await session.commit()
            assert row is not None
            return _consent(row)

    async def update_consent(
        self, workspace_id: UUID, fields: dict[str, bool]
    ) -> LearningConsentRecord:
        async with self.sessions() as session:
            await self._ensure_singletons(session, workspace_id)
            row = await session.get(LearningConsentRow, workspace_id)
            assert row is not None
            for key, value in fields.items():
                if value is not None and hasattr(row, key):
                    setattr(row, key, bool(value))
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _consent(row)

    async def get_brand_profile(self, workspace_id: UUID) -> BrandProfileRecord:
        async with self.sessions() as session:
            await self._ensure_singletons(session, workspace_id)
            row = await session.scalar(
                select(BrandProfileRow).where(BrandProfileRow.workspace_id == workspace_id)
            )
            await session.commit()
            assert row is not None
            return _brand(row)

    async def update_brand_profile(
        self, workspace_id: UUID, fields: dict[str, Any]
    ) -> BrandProfileRecord:
        async with self.sessions() as session:
            await self._ensure_singletons(session, workspace_id)
            row = await session.scalar(
                select(BrandProfileRow).where(BrandProfileRow.workspace_id == workspace_id)
            )
            assert row is not None
            for key, value in fields.items():
                if value is not None and hasattr(row, key):
                    setattr(row, key, value)
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _brand(row)

    async def list_brand_resources(self, workspace_id: UUID) -> list[BrandResourceRecord]:
        async with self.sessions() as session:
            rows = await session.scalars(
                select(BrandResourceRow)
                .where(BrandResourceRow.workspace_id == workspace_id)
                .order_by(BrandResourceRow.added_at)
            )
            return [_resource(row) for row in rows]

    async def create_brand_resource(
        self, resource: BrandResourceRecord
    ) -> BrandResourceRecord:
        async with self.sessions() as session:
            row = BrandResourceRow(
                id=resource.id,
                workspace_id=resource.workspace_id,
                label=resource.label,
                value=resource.value,
                added_at=resource.added_at,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return _resource(row)

    async def delete_brand_resource(self, workspace_id: UUID, resource_id: UUID) -> bool:
        async with self.sessions() as session:
            row = await session.get(BrandResourceRow, resource_id)
            if row is None or row.workspace_id != workspace_id:
                return False
            await session.delete(row)
            await session.commit()
            return True

    async def list_brand_examples(self, workspace_id: UUID) -> list[BrandExampleRecord]:
        async with self.sessions() as session:
            rows = await session.scalars(
                select(BrandExampleRow)
                .where(BrandExampleRow.workspace_id == workspace_id)
                .order_by(BrandExampleRow.added_at)
            )
            return [_example(row) for row in rows]

    async def create_brand_example(
        self, example: BrandExampleRecord
    ) -> BrandExampleRecord:
        async with self.sessions() as session:
            row = BrandExampleRow(
                id=example.id,
                workspace_id=example.workspace_id,
                title=example.title,
                text=example.text,
                added_at=example.added_at,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return _example(row)

    async def delete_brand_example(self, workspace_id: UUID, example_id: UUID) -> bool:
        async with self.sessions() as session:
            row = await session.get(BrandExampleRow, example_id)
            if row is None or row.workspace_id != workspace_id:
                return False
            await session.delete(row)
            await session.commit()
            return True

    async def list_media(self, workspace_id: UUID) -> list[MediaAssetRecord]:
        async with self.sessions() as session:
            rows = await session.scalars(
                select(MediaAssetRow)
                .where(MediaAssetRow.workspace_id == workspace_id)
                .order_by(MediaAssetRow.created_at.desc())
            )
            return [_media(row) for row in rows]

    async def create_media(self, asset: MediaAssetRecord) -> MediaAssetRecord:
        async with self.sessions() as session:
            row = MediaAssetRow(
                id=asset.id,
                workspace_id=asset.workspace_id,
                storage_path=asset.storage_path,
                original_filename=asset.original_filename,
                kind=asset.kind,
                mime_type=asset.mime_type,
                size_bytes=asset.size_bytes,
                source=asset.source,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return _media(row)

    async def get_media(
        self, workspace_id: UUID, media_id: UUID
    ) -> MediaAssetRecord | None:
        async with self.sessions() as session:
            row = await session.get(MediaAssetRow, media_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            return _media(row)

    async def delete_media(self, workspace_id: UUID, media_id: UUID) -> bool:
        async with self.sessions() as session:
            row = await session.get(MediaAssetRow, media_id)
            if row is None or row.workspace_id != workspace_id:
                return False
            await session.execute(
                delete(PostMediaLinkRow).where(
                    PostMediaLinkRow.media_asset_id == media_id
                )
            )
            await session.delete(row)
            await session.commit()
            return True

    async def list_connections(self, workspace_id: UUID) -> list[ConnectionRecord]:
        async with self.sessions() as session:
            rows = await session.scalars(
                select(ConnectionRow)
                .where(ConnectionRow.workspace_id == workspace_id)
                .order_by(ConnectionRow.kind, ConnectionRow.provider)
            )
            return [_connection(row) for row in rows]

    async def create_notification(
        self, notification: NotificationRecord
    ) -> NotificationRecord:
        async with self.sessions() as session:
            row = NotificationRow(
                id=notification.id,
                workspace_id=notification.workspace_id,
                type=notification.type,
                title=notification.title,
                body=notification.body,
                target_route=notification.target_route,
                read_at=notification.read_at,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return _notification(row)

    async def list_notifications(self, workspace_id: UUID) -> list[NotificationRecord]:
        async with self.sessions() as session:
            rows = await session.scalars(
                select(NotificationRow)
                .where(NotificationRow.workspace_id == workspace_id)
                .order_by(NotificationRow.created_at.desc())
            )
            return [_notification(row) for row in rows]

    async def mark_notification_read(
        self, workspace_id: UUID, notification_id: UUID
    ) -> NotificationRecord | None:
        async with self.sessions() as session:
            row = await session.get(NotificationRow, notification_id)
            if row is None or row.workspace_id != workspace_id:
                return None
            row.read_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _notification(row)

    async def mark_all_notifications_read(self, workspace_id: UUID) -> int:
        async with self.sessions() as session:
            result = await session.execute(
                update(NotificationRow)
                .where(
                    NotificationRow.workspace_id == workspace_id,
                    NotificationRow.read_at.is_(None),
                )
                .values(read_at=utcnow())
            )
            await session.commit()
            rowcount = getattr(result, "rowcount", 0)
            return int(rowcount or 0)

    async def get_notification_preferences(
        self, workspace_id: UUID
    ) -> NotificationPreferencesRecord:
        async with self.sessions() as session:
            await self._ensure_singletons(session, workspace_id)
            row = await session.get(NotificationPreferencesRow, workspace_id)
            await session.commit()
            assert row is not None
            return _notification_prefs(row)

    async def update_notification_preferences(
        self, workspace_id: UUID, fields: dict[str, bool]
    ) -> NotificationPreferencesRecord:
        async with self.sessions() as session:
            await self._ensure_singletons(session, workspace_id)
            row = await session.get(NotificationPreferencesRow, workspace_id)
            assert row is not None
            for key, value in fields.items():
                if value is not None and hasattr(row, key):
                    setattr(row, key, bool(value))
            row.updated_at = utcnow()
            await session.commit()
            await session.refresh(row)
            return _notification_prefs(row)
