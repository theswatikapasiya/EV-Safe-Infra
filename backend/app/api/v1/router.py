from fastapi import APIRouter, Depends

from app.common.schemas.health import ApiV1HealthResponse, DependencyChecks
from app.core.config import Settings, get_settings
from app.database.session import check_database_connection
from app.modules.admin.router import admin_router
from app.modules.auth.router import auth_router
from app.modules.billing.router import billing_router
from app.modules.operator.router import operator_router
from app.modules.queue.router import queue_router
from app.modules.sessions.router import sessions_router
from app.modules.stations.router import stations_router
from app.modules.vehicles.router import vehicles_router
from app.services.redis_client import check_redis_connection

v1_router = APIRouter()
v1_router.include_router(auth_router)
v1_router.include_router(vehicles_router)
v1_router.include_router(stations_router)
v1_router.include_router(sessions_router)
v1_router.include_router(queue_router)
v1_router.include_router(billing_router)
v1_router.include_router(operator_router)
v1_router.include_router(admin_router)


@v1_router.get(
    "/health",
    response_model=ApiV1HealthResponse,
    tags=["Health"],
    summary="API v1 health check",
)
def api_v1_health(settings: Settings = Depends(get_settings)) -> ApiV1HealthResponse:
    """Return versioned API health and non-blocking dependency status."""
    db_ok = check_database_connection()
    redis_ok = check_redis_connection()
    return ApiV1HealthResponse(
        status="ok",
        api_version="v1",
        environment=settings.ENVIRONMENT,
        checks=DependencyChecks(
            database="connected" if db_ok else "unavailable",
            redis="connected" if redis_ok else "unavailable",
        ),
    )
