from fastapi import APIRouter, Depends

from app.api.v1.router import v1_router
from app.common.schemas.health import (
    DependencyChecks,
    HealthCheckResponse,
    RootInfoResponse,
)
from app.core.config import Settings, get_settings
from app.database.session import check_database_connection
from app.services.redis_client import check_redis_connection

root_router = APIRouter()


@root_router.get(
    "/",
    response_model=RootInfoResponse,
    tags=["System"],
    summary="Root application metadata",
)
def read_root(settings: Settings = Depends(get_settings)) -> RootInfoResponse:
    """Return safe public metadata confirming service identity and status."""
    return RootInfoResponse(
        name=settings.APP_NAME,
        version=settings.APP_VERSION,
        environment=settings.ENVIRONMENT,
        status="operational",
    )


@root_router.get(
    "/health",
    response_model=HealthCheckResponse,
    tags=["Health"],
    summary="Application health check",
)
def read_health(settings: Settings = Depends(get_settings)) -> HealthCheckResponse:
    """Return application liveness alongside database and Redis checks."""
    db_ok = check_database_connection()
    redis_ok = check_redis_connection()
    return HealthCheckResponse(
        status="ok",
        environment=settings.ENVIRONMENT,
        checks=DependencyChecks(
            database="connected" if db_ok else "unavailable",
            redis="connected" if redis_ok else "unavailable",
        ),
    )


def build_api_router(settings: Settings) -> APIRouter:
    """Assemble top-level and versioned routers using configured API prefix."""
    router = APIRouter()
    router.include_router(root_router)
    router.include_router(v1_router, prefix=settings.API_V1_PREFIX)
    return router

