from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def test_root_endpoint_returns_safe_metadata(client: TestClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload == {
        "name": "EVSafeInfra",
        "version": "0.1.0",
        "environment": "test",
        "status": "operational",
    }
    assert "DATABASE_URL" not in str(payload)
    assert response.headers.get("X-Request-ID")


def test_health_endpoint_reports_ok_even_when_redis_unavailable(
    client: TestClient,
) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["environment"] == "test"
    assert payload["checks"]["database"] == "connected"
    assert payload["checks"]["redis"] == "unavailable"


def test_api_v1_health_endpoint(client: TestClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["api_version"] == "v1"
    assert payload["checks"]["database"] == "connected"
    assert payload["checks"]["redis"] in {"connected", "unavailable"}


def test_cors_allows_configured_origin_and_blocks_unknown_origin(
    client: TestClient,
) -> None:
    allowed = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert allowed.status_code == 200
    assert (
        allowed.headers.get("access-control-allow-origin")
        == "http://localhost:5173"
    )

    blocked = client.options(
        "/api/v1/health",
        headers={
            "Origin": "https://untrusted.example.com",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert "access-control-allow-origin" not in blocked.headers


def test_production_mode_disables_swagger_docs() -> None:
    prod_settings = Settings(
        ENVIRONMENT="production",
        DEBUG=False,
        DATABASE_URL="sqlite+pysqlite:///:memory:",
        JWT_SECRET_KEY="prod-test-secret-key-at-least-32-characters",
    )
    app = create_app(settings_override=prod_settings)
    with TestClient(app) as prod_client:
        assert prod_client.get("/docs").status_code == 404
        assert prod_client.get("/redoc").status_code == 404

