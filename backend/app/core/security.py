import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

import jwt
import redis
from argon2 import PasswordHasher, Type
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from jwt import InvalidTokenError
from redis.exceptions import RedisError

from app.core.config import Settings
from app.core.exceptions import UnauthorizedException

_password_hasher = PasswordHasher(
    time_cost=3,
    memory_cost=65536,
    parallelism=4,
    hash_len=32,
    salt_len=16,
    type=Type.ID,
)

# Fallback in-memory revocation store when Redis is unavailable in local/test mode.
_REVOKED_JTI_FALLBACK: dict[str, int] = {}


def hash_password(plain_password: str) -> str:
    """Hash a password using Argon2id."""
    return _password_hasher.hash(plain_password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a plaintext password against an Argon2id hash."""
    try:
        return bool(_password_hasher.verify(password_hash, plain_password))
    except (VerifyMismatchError, InvalidHashError, VerificationError):
        return False


def create_access_token(
    user_id: str,
    role: str,
    settings: Settings,
    expires_delta: timedelta | None = None,
) -> tuple[str, str, int]:
    """Create a signed HS256 JWT access token returning (token, jti, expires_in_seconds)."""
    now = datetime.now(UTC)
    delta = expires_delta or timedelta(
        minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES
    )
    expires_at = now + delta
    jti = str(uuid.uuid4())

    payload: dict[str, Any] = {
        "sub": user_id,
        "role": role,
        "jti": jti,
        "iss": settings.JWT_ISSUER,
        "iat": int(now.timestamp()),
        "exp": int(expires_at.timestamp()),
    }

    token = jwt.encode(
        payload,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )
    return token, jti, max(1, int(delta.total_seconds()))


def decode_access_token(token: str, settings: Settings) -> dict[str, Any]:
    """Decode and strictly validate JWT signature, algorithm, issuer, and required claims."""
    if not token or not token.strip():
        raise UnauthorizedException("Missing authentication token.")

    try:
        header = jwt.get_unverified_header(token)
        if header.get("alg") != settings.JWT_ALGORITHM:
            raise UnauthorizedException("Invalid authentication token algorithm.")

        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
            issuer=settings.JWT_ISSUER,
            options={
                "require": ["sub", "role", "jti", "iss", "iat", "exp"],
                "verify_signature": True,
                "verify_exp": True,
                "verify_iat": True,
                "verify_iss": True,
            },
        )
        return dict(payload)
    except UnauthorizedException:
        raise
    except InvalidTokenError as exc:
        raise UnauthorizedException("Invalid or expired authentication token.") from exc


def revoke_token(
    jti: str,
    exp_timestamp: int,
    redis_client: redis.Redis | None = None,
) -> None:
    """Revoke a JWT token ID until its expiration timestamp."""
    now_ts = int(datetime.now(UTC).timestamp())
    ttl = max(1, exp_timestamp - now_ts)

    if redis_client is not None:
        try:
            redis_client.setex(f"revoked_jti:{jti}", ttl, "1")
            return
        except RedisError:
            pass

    _REVOKED_JTI_FALLBACK[jti] = exp_timestamp


def is_token_revoked(
    jti: str,
    redis_client: redis.Redis | None = None,
) -> bool:
    """Check whether a JWT token ID has been revoked."""
    if redis_client is not None:
        try:
            if redis_client.exists(f"revoked_jti:{jti}"):
                return True
        except RedisError:
            pass

    now_ts = int(datetime.now(UTC).timestamp())
    expired = [k for k, exp in _REVOKED_JTI_FALLBACK.items() if exp <= now_ts]
    for k in expired:
        _REVOKED_JTI_FALLBACK.pop(k, None)

    return jti in _REVOKED_JTI_FALLBACK


def clear_revoked_tokens_fallback() -> None:
    """Reset in-memory revocation cache (used in tests)."""
    _REVOKED_JTI_FALLBACK.clear()

