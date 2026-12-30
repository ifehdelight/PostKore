from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import api_router
from app.core.config import Settings, get_settings
from app.db.repository import InMemoryWorkspaceRepository, WorkspaceRepository
from app.db.session import make_engine, make_session_factory, normalize_database_url
from app.db.sqlalchemy_repository import SqlAlchemyWorkspaceRepository
from app.services.workspace_service import WorkspaceService

DEPLOYED_ENVIRONMENTS = frozenset({"staging", "production"})


def _is_deployed_environment(settings: Settings) -> bool:
    return settings.environment.strip().lower() in DEPLOYED_ENVIRONMENTS


def _require_database_url(settings: Settings) -> None:
    if _is_deployed_environment(settings) and not settings.database_url.strip():
        raise RuntimeError(
            "DATABASE_URL is required when ENVIRONMENT is staging or production; "
            "refusing to start with the in-memory repository."
        )


def create_app(
    settings: Settings | None = None,
    repository: WorkspaceRepository | None = None,
) -> FastAPI:
    resolved_settings = settings or get_settings()
    if repository is None:
        _require_database_url(resolved_settings)
    app = FastAPI(title="PostKore API", version="0.1.0")
    app.state.settings = resolved_settings
    resolved_repository: WorkspaceRepository
    if repository is not None:
        resolved_repository = repository
    elif resolved_settings.database_url.strip():
        engine = make_engine(normalize_database_url(resolved_settings))
        resolved_repository = SqlAlchemyWorkspaceRepository(
            make_session_factory(engine)
        )
        app.state.engine = engine
    else:
        resolved_repository = InMemoryWorkspaceRepository()
    app.state.repository = resolved_repository
    app.state.service = WorkspaceService(resolved_repository)
    app.state.auth_verifier = None

    app.add_middleware(
        CORSMiddleware,
        allow_origins=resolved_settings.allowed_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    from app.core.responses import register_exception_handlers

    register_exception_handlers(app)

    @app.get("/health", tags=["health"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/ready", tags=["health"])
    async def ready() -> JSONResponse:
        repository = getattr(app.state, "repository", None)
        if repository is None:
            return JSONResponse(
                status_code=503,
                content={"ready": False, "database": "not_configured"},
            )
        try:
            await repository.ping()
        except Exception:
            return JSONResponse(
                status_code=503,
                content={"ready": False, "database": "unavailable"},
            )
        return JSONResponse(
            status_code=200, content={"ready": True, "database": "ok"}
        )

    app.include_router(api_router, prefix="/api/v1")
    return app


app = create_app()
