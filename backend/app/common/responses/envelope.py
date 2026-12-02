from typing import Any, Generic, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class ErrorResponse(BaseModel):
    """Consistent error payload returned by global exception handlers."""

    code: str
    message: str
    details: dict[str, Any] | None = None
    request_id: str | None = None


class ApiResponse(BaseModel, Generic[T]):
    """Optional standardized success envelope for future domain endpoints."""

    status: str = "success"
    data: T

