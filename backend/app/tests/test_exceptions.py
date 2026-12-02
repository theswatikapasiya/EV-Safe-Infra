from fastapi import APIRouter
from fastapi.testclient import TestClient
from pydantic import BaseModel

from app.core.config import Settings
from app.core.exceptions import AppException
from app.main import create_app


class _PayloadModel(BaseModel):
    count: int


def test_exception_handlers_return_structured_json_without_stack_traces() -> None:
    settings = Settings(
        ENVIRONMENT="production",
        DEBUG=False,
        DATABASE_URL="sqlite+pysqlite:///:memory:",
        JWT_SECRET_KEY="prod-test-secret-key-at-least-32-characters",
    )
    app = create_app(settings_override=settings)

    test_router = APIRouter()

    @test_router.get("/__test/app-error")
    def trigger_app_error() -> None:
        raise AppException(
            message="Resource could not be processed.",
            status_code=409,
            code="CONFLICT_ERROR",
        )

    @test_router.post("/__test/validation")
    def trigger_validation(payload: _PayloadModel) -> dict[str, int]:
        return {"count": payload.count}

    @test_router.get("/__test/crash")
    def trigger_unhandled_error() -> None:
        raise RuntimeError("sensitive internal trace detail")

    app.include_router(test_router)

    with TestClient(app, raise_server_exceptions=False) as test_client:
        app_err = test_client.get("/__test/app-error")
        assert app_err.status_code == 409
        assert app_err.json()["code"] == "CONFLICT_ERROR"
        assert app_err.json()["message"] == "Resource could not be processed."

        val_err = test_client.post(
            "/__test/validation", json={"count": "not-an-int"}
        )
        assert val_err.status_code == 422
        assert val_err.json()["code"] == "VALIDATION_ERROR"
        assert "errors" in val_err.json()["details"]

        crash = test_client.get("/__test/crash")
        assert crash.status_code == 500
        crash_json = crash.json()
        assert crash_json["code"] == "INTERNAL_SERVER_ERROR"
        assert "sensitive internal trace detail" not in str(crash_json)
        assert "Traceback" not in str(crash_json)

        not_found = test_client.get("/__test/nonexistent")
        assert not_found.status_code == 404
        assert not_found.json()["code"] == "HTTP_ERROR"

