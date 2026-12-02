import re
from typing import Any

SENSITIVE_KEYS = frozenset(
    {
        "password",
        "passwd",
        "secret",
        "token",
        "access_token",
        "refresh_token",
        "authorization",
        "api_key",
        "apikey",
        "cookie",
        "set-cookie",
        "database_url",
        "redis_url",
    }
)

_DSN_CREDENTIAL_PATTERN = re.compile(r"://([^:/\s]+):([^@/\s]+)@")


def redact_dsn_credentials(text: str) -> str:
    """Mask user/password credentials embedded in connection strings."""
    return _DSN_CREDENTIAL_PATTERN.sub("://***:***@", text)


def sanitize_mapping(data: dict[str, Any]) -> dict[str, Any]:
    """Return a copy of a mapping with sensitive keys redacted."""
    sanitized: dict[str, Any] = {}
    for key, value in data.items():
        if key.lower() in SENSITIVE_KEYS:
            sanitized[key] = "[REDACTED]"
        elif isinstance(value, dict):
            sanitized[key] = sanitize_mapping(value)
        elif isinstance(value, str):
            sanitized[key] = redact_dsn_credentials(value)
        else:
            sanitized[key] = value
    return sanitized

