import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import build_api_router
from app.core.config import Settings, get_settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging
from app.core.middleware import RequestContextLoggingMiddleware
from app.database.session import dispose_database, init_database
from app.services.redis_client import close_redis, init_redis

logger = logging.getLogger("evsafeinfra.app")


def create_app(settings_override: Settings | None = None) -> FastAPI:
    """Application factory for the EVSafeInfra modular monolith."""
    settings = settings_override or get_settings()
    configure_logging(settings.LOG_LEVEL)

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        logger.info(
            "Starting %s (%s) environment=%s",
            settings.APP_NAME,
            settings.APP_VERSION,
            settings.ENVIRONMENT,
        )
        init_database(settings)
        init_redis(settings)
        try:
            yield
        finally:
            close_redis()
            dispose_database()
            logger.info("Stopped %s cleanly.", settings.APP_NAME)

    app = FastAPI(
        title=settings.APP_NAME,
        description="Secure EV Charging Infrastructure Management & Cybersecurity Platform API",
        version=settings.APP_VERSION,
        debug=settings.DEBUG and not settings.is_production,
        docs_url=None if settings.is_production else "/docs",
        redoc_url=None if settings.is_production else "/redoc",
        lifespan=lifespan,
    )

    if settings_override is not None:
        app.dependency_overrides[get_settings] = lambda: settings_override

    app.add_middleware(RequestContextLoggingMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
    )

    register_exception_handlers(app, settings)
    app.include_router(build_api_router(settings))
    return app


app = create_app()

