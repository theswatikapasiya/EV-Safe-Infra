from unittest.mock import MagicMock

from app.core.config import Settings
from app.services.redis_client import check_redis_connection, create_redis_client


def test_redis_health_check_handles_unreachable_server_gracefully() -> None:
    settings = Settings(
        ENVIRONMENT="test",
        REDIS_URL="redis://127.0.0.1:6399/0",
    )
    client = create_redis_client(settings)
    try:
        assert check_redis_connection(client) is False
    finally:
        client.close()


def test_redis_health_check_returns_true_when_ping_succeeds() -> None:
    mock_client = MagicMock()
    mock_client.ping.return_value = True
    assert check_redis_connection(mock_client) is True

