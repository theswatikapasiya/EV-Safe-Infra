import pytest
from pydantic import ValidationError

from app.common.utilities.sanitization import (
    redact_dsn_credentials,
    sanitize_mapping,
)
from app.core.config import Settings


def test_settings_parse_comma_separated_cors_and_prefix() -> None:
    settings = Settings(
        ENVIRONMENT="staging",
        API_V1_PREFIX="api/v1/",
        CORS_ORIGINS="http://localhost:5173, https://app.example.com",
    )
    assert settings.API_V1_PREFIX == "/api/v1"
    assert settings.CORS_ORIGINS == [
        "http://localhost:5173",
        "https://app.example.com",
    ]
    assert settings.is_production is False


def test_settings_forbid_wildcard_cors_with_credentials() -> None:
    with pytest.raises(ValidationError):
        Settings(CORS_ORIGINS=["*"])


def test_settings_require_strong_jwt_secret_in_production() -> None:
    with pytest.raises(ValidationError):
        Settings(ENVIRONMENT="production")


def test_sanitization_masks_credentials_and_sensitive_fields() -> None:
    masked_dsn = redact_dsn_credentials(
        "postgresql+psycopg://evuser:supersecret@db:5432/evsafeinfra"
    )
    assert "supersecret" not in masked_dsn
    assert "://***:***@" in masked_dsn

    sanitized = sanitize_mapping(
        {
            "email": "user@example.com",
            "password": "secret-password",
            "token": "jwt-token",
            "database_url": "postgresql://u:p@host/db",
        }
    )
    assert sanitized["email"] == "user@example.com"
    assert sanitized["password"] == "[REDACTED]"
    assert sanitized["token"] == "[REDACTED]"
    assert sanitized["database_url"] == "[REDACTED]"

