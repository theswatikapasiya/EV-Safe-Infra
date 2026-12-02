import logging
from collections.abc import Generator

import redis
from redis.exceptions import RedisError

from app.core.config import Settings, get_settings

logger = logging.getLogger("evsafeinfra.redis")

_redis_client: redis.Redis | None = None


def create_redis_client(settings: Settings | None = None) -> redis.Redis:
    """Create a configured Redis client with short connection timeouts."""
    cfg = settings or get_settings()
    return redis.Redis.from_url(
        cfg.REDIS_URL,
        decode_responses=True,
        socket_connect_timeout=1.0,
        socket_timeout=1.0,
    )


def init_redis(settings: Settings | None = None) -> redis.Redis | None:
    """Initialize reusable Redis client without failing startup if unreachable."""
    global _redis_client
    try:
        _redis_client = create_redis_client(settings)
    except Exception as exc:
        logger.warning("Redis client initialization failed (%s).", type(exc).__name__)
        _redis_client = None
    return _redis_client


def close_redis() -> None:
    """Close reusable Redis client connections on shutdown."""
    global _redis_client
    if _redis_client is not None:
        try:
            _redis_client.close()
        except RedisError:
            pass
    _redis_client = None


def get_redis() -> Generator[redis.Redis | None, None, None]:
    """FastAPI dependency providing the reusable Redis client."""
    yield _redis_client


def check_redis_connection(client: redis.Redis | None = None) -> bool:
    """Probe Redis availability gracefully; returns False if unreachable."""
    target = client or _redis_client
    if target is None:
        return False

    try:
        return bool(target.ping())
    except RedisError as exc:
        logger.warning("Redis health check failed (%s).", type(exc).__name__)
        return False

