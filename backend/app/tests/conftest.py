from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.core.security import clear_revoked_tokens_fallback
from app.database.models import Base
from app.database.session import create_db_engine
from app.main import create_app


@pytest.fixture
def test_settings(tmp_path: Path) -> Settings:
    db_path = tmp_path / "test_evsafeinfra.db"
    return Settings(
        APP_NAME="EVSafeInfra",
        APP_VERSION="0.1.0",
        ENVIRONMENT="test",
        DEBUG=False,
        API_V1_PREFIX="/api/v1",
        LOG_LEVEL="WARNING",
        DATABASE_URL=f"sqlite+pysqlite:///{db_path}",
        REDIS_URL="redis://127.0.0.1:6399/0",
        CORS_ORIGINS=["http://localhost:5173"],
        JWT_SECRET_KEY="test-only-secret-key-at-least-32-bytes-long",
        JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60,
    )


@pytest.fixture
def client(test_settings: Settings) -> Generator[TestClient, None, None]:
    clear_revoked_tokens_fallback()
    engine = create_db_engine(test_settings)
    Base.metadata.create_all(bind=engine)
    engine.dispose()

    app = create_app(settings_override=test_settings)
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client

    clear_revoked_tokens_fallback()
