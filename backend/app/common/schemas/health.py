from typing import Literal

from pydantic import BaseModel


DependencyState = Literal["connected", "unavailable"]


class DependencyChecks(BaseModel):
    database: DependencyState
    redis: DependencyState


class RootInfoResponse(BaseModel):
    name: str
    version: str
    environment: str
    status: Literal["operational"] = "operational"


class HealthCheckResponse(BaseModel):
    status: Literal["ok"] = "ok"
    environment: str
    checks: DependencyChecks


class ApiV1HealthResponse(HealthCheckResponse):
    api_version: Literal["v1"] = "v1"

