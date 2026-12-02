from datetime import datetime
from typing import Literal

from pydantic import BaseModel

from app.database.models.audit import AuditCategory, AuditResult
from app.database.models.user import AccountStatus, UserRole
from app.modules.audit.schemas import AuditLogResponse
from app.modules.operator.schemas import OperatorChargerItem
from app.modules.stations.schemas import StationResponse


class AdminPlatformOverview(BaseModel):
    total_users: int
    ev_owners: int
    station_operators: int
    administrators: int
    total_stations: int
    total_chargers: int
    total_sessions: int


class AdminInfrastructureOverview(BaseModel):
    operational_stations: int
    unavailable_stations: int
    operational_chargers: int
    occupied_chargers: int
    unavailable_chargers: int
    maintenance_chargers: int


class AdminSystemHealthResponse(BaseModel):
    api_status: Literal["ok"]
    database_status: Literal["connected", "unavailable"]
    redis_status: Literal["connected", "unavailable"]
    environment: str
    app_version: str
    migration_revision: str | None
    checked_at: datetime


class AdminSecuritySummary(BaseModel):
    recent_auth_success_count: int
    failed_login_attempts_count: int
    unauthorized_access_denials_count: int
    privileged_actions_count: int
    security_findings_count: int
    active_incidents_count: int
    attack_lab_tests_executed: bool


class AdminOverviewResponse(BaseModel):
    platform_overview: AdminPlatformOverview
    infrastructure_overview: AdminInfrastructureOverview
    application_health: AdminSystemHealthResponse
    security_summary: AdminSecuritySummary


class AdminUserItem(BaseModel):
    id: str
    full_name: str
    email: str
    role: UserRole
    account_status: AccountStatus
    assigned_station_ids: list[str]
    created_at: datetime
    updated_at: datetime


class AdminUserRoleUpdateRequest(BaseModel):
    role: UserRole


class AdminUserStatusUpdateRequest(BaseModel):
    account_status: AccountStatus


class AdminStationAssignmentOperator(BaseModel):
    user_id: str
    full_name: str
    email: str


class AdminStationItem(BaseModel):
    station: StationResponse
    assigned_operators: list[AdminStationAssignmentOperator]


class AdminOperatorAssignmentRequest(BaseModel):
    operator_user_id: str


class AdminSecurityOverviewResponse(BaseModel):
    summary: AdminSecuritySummary
    recent_security_audit_logs: list[AuditLogResponse]
    events_module_note: str
    findings_module_note: str
    incidents_module_note: str


class AttackLabCategoryItem(BaseModel):
    id: str
    order: int
    name: str
    description: str
    scope: str
    test_case_count: int
    status: Literal["NOT TESTED"]
    last_execution: datetime | None = None


class AttackLabStatusResponse(BaseModel):
    environment_designation: Literal["LOCAL AUTHORIZED TEST ENVIRONMENT"]
    target_application: str
    lab_scope: str
    phase_notice: str
    tests_executed: bool
    total_categories: int
    total_test_cases: int
    categories: list[AttackLabCategoryItem]


class AuditLogQueryFilter(BaseModel):
    category: AuditCategory | None = None
    result: AuditResult | None = None
    search: str | None = None

