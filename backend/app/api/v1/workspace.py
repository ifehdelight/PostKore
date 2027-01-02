from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request, Response

from app.core.errors import ApiError
from app.core.responses import success_payload
from app.core.security import AuthenticatedUser, get_current_user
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
from app.services.workspace_service import WorkspaceService

router = APIRouter(tags=["workspace"])


def get_service(request: Request) -> WorkspaceService:
    service = request.app.state.service
    if not isinstance(service, WorkspaceService):
        raise RuntimeError("Workspace service is not configured")
    return service


@router.get("/me")
async def me(
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    data = await get_service(request).get_me(user)
    return success_payload(data, request)


@router.patch("/me")
async def update_me(
    payload: ProfileUpdate,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    data = await get_service(request).update_me(user, payload)
    return success_payload(data, request)


@router.get("/me/username-availability")
async def username_availability(
    request: Request,
    handle: str = Query(...),
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    data = await get_service(request).check_username_availability(user, handle)
    return success_payload(data, request)


@router.get("/workspaces/{workspace_id}/campaigns")
async def list_campaigns(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(await get_service(request).list_campaigns(user, workspace_id), request)


@router.post("/workspaces/{workspace_id}/campaigns", status_code=201)
async def create_campaign(
    payload: CampaignCreate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).create_campaign(user, workspace_id, payload), request
    )


@router.patch("/workspaces/{workspace_id}/campaigns/{campaign_id}")
async def update_campaign(
    payload: CampaignUpdate,
    workspace_id: UUID,
    campaign_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).update_campaign(user, workspace_id, campaign_id, payload),
        request,
    )


@router.delete("/workspaces/{workspace_id}/campaigns/{campaign_id}", status_code=204)
async def delete_campaign(
    workspace_id: UUID,
    campaign_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> Response:
    await get_service(request).delete_campaign(user, workspace_id, campaign_id)
    return Response(status_code=204)


@router.get("/workspaces/{workspace_id}/posts")
async def list_posts(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(await get_service(request).list_posts(user, workspace_id), request)


@router.post("/workspaces/{workspace_id}/posts", status_code=201)
async def create_post(
    payload: PostCreate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).create_post(user, workspace_id, payload), request
    )


@router.get("/workspaces/{workspace_id}/posts/{post_id}")
async def get_post(
    workspace_id: UUID,
    post_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).get_post(user, workspace_id, post_id), request
    )


@router.patch("/workspaces/{workspace_id}/posts/{post_id}")
async def update_post(
    payload: PostUpdate,
    workspace_id: UUID,
    post_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).update_post(user, workspace_id, post_id, payload), request
    )


@router.delete("/workspaces/{workspace_id}/posts/{post_id}", status_code=204)
async def delete_post(
    workspace_id: UUID,
    post_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> Response:
    await get_service(request).delete_post(user, workspace_id, post_id)
    return Response(status_code=204)


@router.post(
    "/workspaces/{workspace_id}/posts/{post_id}/versions/{platform}/approve"
)
async def approve_version(
    workspace_id: UUID,
    post_id: UUID,
    platform: str,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).approve_version(user, workspace_id, post_id, platform),
        request,
    )


@router.post(
    "/workspaces/{workspace_id}/posts/{post_id}/versions/approve-all"
)
async def approve_all_versions(
    workspace_id: UUID,
    post_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).approve_all_versions(user, workspace_id, post_id),
        request,
    )


@router.post(
    "/workspaces/{workspace_id}/posts/{post_id}/versions/{platform}/unapprove"
)
async def unapprove_version(
    workspace_id: UUID,
    post_id: UUID,
    platform: str,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).unapprove_version(user, workspace_id, post_id, platform),
        request,
    )


@router.post(
    "/workspaces/{workspace_id}/posts/{post_id}/versions/{platform}/schedule"
)
async def schedule_version(
    payload: ScheduleInput,
    workspace_id: UUID,
    post_id: UUID,
    platform: str,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).schedule_version(
            user, workspace_id, post_id, platform, payload
        ),
        request,
    )


@router.post(
    "/workspaces/{workspace_id}/posts/{post_id}/versions/{platform}/unschedule"
)
async def unschedule_version(
    workspace_id: UUID,
    post_id: UUID,
    platform: str,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).unschedule_version(user, workspace_id, post_id, platform),
        request,
    )


@router.post("/workspaces/{workspace_id}/posts/{post_id}/submit")
async def submit_post(
    workspace_id: UUID,
    post_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).submit_post(user, workspace_id, post_id),
        request,
    )


@router.get("/workspaces/{workspace_id}/calendar")
async def calendar(
    workspace_id: UUID,
    request: Request,
    from_: datetime | None = Query(default=None, alias="from"),
    to: datetime | None = Query(default=None),
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).calendar(user, workspace_id, from_, to), request
    )


@router.get("/workspaces/{workspace_id}/persona")
async def get_persona(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).get_persona(user, workspace_id), request
    )


@router.patch("/workspaces/{workspace_id}/persona")
async def update_persona(
    payload: PersonaUpdate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).update_persona(user, workspace_id, payload), request
    )


@router.get("/workspaces/{workspace_id}/persona/memories")
async def list_memories(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).list_memories(user, workspace_id), request
    )


@router.post("/workspaces/{workspace_id}/persona/memories", status_code=201)
async def create_memory(
    payload: MemoryCreate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).create_memory(user, workspace_id, payload), request
    )


@router.patch("/workspaces/{workspace_id}/persona/memories/{memory_id}")
async def update_memory(
    payload: MemoryUpdate,
    workspace_id: UUID,
    memory_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).update_memory(user, workspace_id, memory_id, payload),
        request,
    )


@router.delete(
    "/workspaces/{workspace_id}/persona/memories/{memory_id}", status_code=204
)
async def delete_memory(
    workspace_id: UUID,
    memory_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> Response:
    await get_service(request).delete_memory(user, workspace_id, memory_id)
    return Response(status_code=204)


@router.get("/workspaces/{workspace_id}/persona/suggestions")
async def list_suggestions(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).list_suggestions(user, workspace_id), request
    )


@router.post("/workspaces/{workspace_id}/persona/suggestions/{suggestion_id}/accept")
async def accept_suggestion(
    workspace_id: UUID,
    suggestion_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).accept_suggestion(user, workspace_id, suggestion_id),
        request,
    )


@router.post("/workspaces/{workspace_id}/persona/suggestions/{suggestion_id}/dismiss")
async def dismiss_suggestion(
    workspace_id: UUID,
    suggestion_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).dismiss_suggestion(user, workspace_id, suggestion_id),
        request,
    )


@router.post("/workspaces/{workspace_id}/persona/reset")
async def reset_persona(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).reset_persona(user, workspace_id), request
    )


@router.get("/workspaces/{workspace_id}/learning/consent")
async def get_consent(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(await get_service(request).get_consent(user, workspace_id), request)


@router.patch("/workspaces/{workspace_id}/learning/consent")
async def update_consent(
    payload: ConsentUpdate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).update_consent(user, workspace_id, payload), request
    )


@router.get("/workspaces/{workspace_id}/brand-profile")
async def get_brand_profile(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).get_brand_profile(user, workspace_id), request
    )


@router.patch("/workspaces/{workspace_id}/brand-profile")
async def update_brand_profile(
    payload: BrandProfileUpdate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).update_brand_profile(user, workspace_id, payload),
        request,
    )


@router.get("/workspaces/{workspace_id}/brand-profile/resources")
async def list_brand_resources(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).list_brand_resources(user, workspace_id), request
    )


@router.post("/workspaces/{workspace_id}/brand-profile/resources", status_code=201)
async def create_brand_resource(
    payload: BrandResourceCreate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).create_brand_resource(user, workspace_id, payload),
        request,
    )


@router.delete(
    "/workspaces/{workspace_id}/brand-profile/resources/{resource_id}",
    status_code=204,
)
async def delete_brand_resource(
    workspace_id: UUID,
    resource_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> Response:
    await get_service(request).delete_brand_resource(user, workspace_id, resource_id)
    return Response(status_code=204)


@router.get("/workspaces/{workspace_id}/brand-profile/examples")
async def list_brand_examples(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).list_brand_examples(user, workspace_id), request
    )


@router.post("/workspaces/{workspace_id}/brand-profile/examples", status_code=201)
async def create_brand_example(
    payload: BrandExampleCreate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).create_brand_example(user, workspace_id, payload),
        request,
    )


@router.delete(
    "/workspaces/{workspace_id}/brand-profile/examples/{example_id}",
    status_code=204,
)
async def delete_brand_example(
    workspace_id: UUID,
    example_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> Response:
    await get_service(request).delete_brand_example(user, workspace_id, example_id)
    return Response(status_code=204)


@router.get("/workspaces/{workspace_id}/media")
async def list_media(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(await get_service(request).list_media(user, workspace_id), request)


@router.post("/workspaces/{workspace_id}/media", status_code=201)
async def create_media(
    payload: MediaCreate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    data = await get_service(request).create_media(
        user, workspace_id, payload, request.app.state.settings.max_media_bytes
    )
    return success_payload(data, request)


@router.get("/workspaces/{workspace_id}/media/{media_id}/download-url")
async def media_download_url(
    workspace_id: UUID,
    media_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    service = get_service(request)
    await service.require_workspace(user, workspace_id)
    asset = await service.repository.get_media(workspace_id, media_id)
    if asset is None:
        from app.core.errors import not_found

        raise not_found("Media asset not found.")
    raise ApiError(
        501,
        "NOT_IMPLEMENTED",
        "Signed media URLs require Supabase Storage configuration.",
    )


@router.delete("/workspaces/{workspace_id}/media/{media_id}", status_code=204)
async def delete_media(
    workspace_id: UUID,
    media_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> Response:
    await get_service(request).delete_media(user, workspace_id, media_id)
    return Response(status_code=204)


@router.get("/workspaces/{workspace_id}/connections")
async def list_connections(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).list_connections(user, workspace_id), request
    )


@router.get("/workspaces/{workspace_id}/notifications")
async def list_notifications(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).list_notifications(user, workspace_id), request
    )


@router.post("/workspaces/{workspace_id}/notifications/read-all")
async def read_all_notifications(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).mark_all_notifications_read(user, workspace_id), request
    )


@router.patch("/workspaces/{workspace_id}/notifications/{notification_id}/read")
async def mark_notification_read(
    workspace_id: UUID,
    notification_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).mark_notification_read(user, workspace_id, notification_id),
        request,
    )


@router.get("/workspaces/{workspace_id}/notification-preferences")
async def get_notification_preferences(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).get_notification_preferences(user, workspace_id), request
    )


@router.patch("/workspaces/{workspace_id}/notification-preferences")
async def update_notification_preferences(
    payload: NotificationPreferencesUpdate,
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).update_notification_preferences(
            user, workspace_id, payload
        ),
        request,
    )


@router.get("/workspaces/{workspace_id}/bootstrap")
async def workspace_bootstrap(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).get_workspace_bootstrap(user, workspace_id),
        request,
    )


@router.get("/workspaces/{workspace_id}/export")
async def export_workspace(
    workspace_id: UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, Any]:
    return success_payload(
        await get_service(request).export_workspace(user, workspace_id), request
    )


@router.api_route(
    "/ai/generations",
    methods=["GET", "POST"],
    include_in_schema=True,
)
async def ai_generations(request: Request) -> dict[str, Any]:
    raise ApiError(
        501,
        "NOT_IMPLEMENTED",
        "AI generation is not available in this backend foundation step.",
    )


@router.api_route(
    "/ai/edits",
    methods=["POST"],
    include_in_schema=True,
)
async def ai_edits(request: Request) -> dict[str, Any]:
    raise ApiError(
        501,
        "NOT_IMPLEMENTED",
        "AI editing is not available in this backend foundation step.",
    )
