from typing import Any

import redis
from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.database.models.user import User
from app.database.session import get_db
from app.modules.auth.dependencies import (
    get_client_ip,
    get_current_user,
    get_token_payload,
)
from app.modules.auth.schemas import (
    AuthTokenResponse,
    LoginRequest,
    LogoutResponse,
    RegisterRequest,
    UserResponse,
)
from app.modules.auth.service import authenticate_user, logout_user, register_user
from app.services.redis_client import get_redis

auth_router = APIRouter(prefix="/auth", tags=["Authentication"])


@auth_router.post(
    "/register",
    response_model=AuthTokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new EV Owner account",
)
def register(
    payload: RegisterRequest,
    request: Request,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AuthTokenResponse:
    return register_user(
        db=db,
        payload=payload,
        settings=settings,
        ip_address=get_client_ip(request),
    )


@auth_router.post(
    "/login",
    response_model=AuthTokenResponse,
    summary="Sign in with email and password",
)
def login(
    payload: LoginRequest,
    request: Request,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AuthTokenResponse:
    return authenticate_user(
        db=db,
        payload=payload,
        settings=settings,
        ip_address=get_client_ip(request),
    )


@auth_router.post(
    "/logout",
    response_model=LogoutResponse,
    summary="Revoke current access token",
)
def logout(
    request: Request,
    token_payload: dict[str, Any] = Depends(get_token_payload),
    redis_client: redis.Redis | None = Depends(get_redis),
    db: Session = Depends(get_db),
) -> LogoutResponse:
    logout_user(
        token_payload=token_payload,
        redis_client=redis_client,
        db=db,
        ip_address=get_client_ip(request),
    )
    return LogoutResponse(message="Signed out successfully.")


@auth_router.get(
    "/me",
    response_model=UserResponse,
    summary="Get authenticated user profile",
)
def read_me(current_user: User = Depends(get_current_user)) -> UserResponse:
    return UserResponse.model_validate(current_user)
