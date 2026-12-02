from datetime import UTC, datetime

from sqlalchemy import func, select, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from app.core.config import Settings
from app.core.exceptions import (
    AppException,
    ConflictException,
    NotFoundException,
)
from app.database.models.audit import AuditCategory, AuditLog, AuditResult
from app.database.models.session import ChargingSession, SessionStatus
from app.database.models.station import (
    ChargerStatus,
    ChargingStation,
    OperatorStationAssignment,
)
from app.database.models.user import AccountStatus, User, UserRole
from app.database.session import check_database_connection
from app.modules.admin.schemas import (
    AdminInfrastructureOverview,
    AdminOverviewResponse,
    AdminPlatformOverview,
    AdminSecurityOverviewResponse,
    AdminSecuritySummary,
    AdminStationAssignmentOperator,
    AdminStationItem,
    AdminSystemHealthResponse,
    AdminUserItem,
    AttackLabCategoryItem,
    AttackLabStatusResponse,
)
from app.modules.audit.schemas import AuditLogResponse
from app.modules.audit.service import record_audit_log
from app.modules.operator.schemas import OperatorChargerItem
from app.modules.sessions.schemas import SessionResponse
from app.modules.sessions.service import to_session_response
from app.modules.stations.service import serialize_station
from app.services.redis_client import check_redis_connection

_ATTACK_LAB_CATEGORIES: tuple[tuple[str, int, str, str, str], ...] = (
    (
        "authentication",
        1,
        "Authentication Testing",
        "Verify password policy enforcement, Argon2id verification, invalid credential lockout behavior, and token issuance hygiene.",
        "/api/v1/auth/login, /api/v1/auth/register, /api/v1/auth/logout",
    ),
    (
        "authorization-rbac",
        2,
        "Authorization & RBAC Testing",
        "Validate role separation across EV_OWNER, STATION_OPERATOR, and ADMIN endpoints without privilege escalation.",
        "/api/v1/operator/*, /api/v1/admin/*, /api/v1/vehicles/*/review",
    ),
    (
        "idor",
        3,
        "IDOR Testing",
        "Test object-level access boundaries on vehicle IDs, session IDs, billing receipts, and operator station assignments.",
        "/api/v1/vehicles/{id}, /api/v1/sessions/{id}, /api/v1/operator/stations/{id}",
    ),
    (
        "api-security",
        4,
        "API Security Testing",
        "Evaluate OpenAPI exposure controls, HTTP method handling, content-type enforcement, and error response hygiene.",
        "/api/v1/* REST endpoints & OpenAPI schema",
    ),
    (
        "input-validation",
        5,
        "Input Validation Testing",
        "Check Pydantic schema validation boundaries, malformed UUID/enum payloads, and injection-resistant ORM parameterization.",
        "Request bodies, query parameters, path parameters",
    ),
    (
        "business-logic",
        6,
        "Business Logic Testing",
        "Test charging state machine transitions, double-booking resistance, queue position tampering, and billing Decimal integrity.",
        "/api/v1/sessions/*, /api/v1/queue/*, /api/v1/billing/*",
    ),
    (
        "session-token",
        7,
        "Session & Token Testing",
        "Verify HS256 JWT claim checks, alg=none rejection, expiry enforcement, and post-logout jti revocation.",
        "Authorization Bearer JWT lifecycle & Redis revocation",
    ),
    (
        "rate-limiting",
        8,
        "Rate Limiting & Abuse Testing",
        "Assess brute-force resilience, burst throttling requirements, and queue/session resource exhaustion vectors.",
        "/api/v1/auth/login, /api/v1/sessions, /api/v1/queue",
    ),
    (
        "security-config",
        9,
        "Security Configuration Testing",
        "Audit CORS origin restrictions, Swagger/OpenAPI production flags, debug error leakage, and secret configuration guards.",
        "CORS middleware, Settings validation, HTTP headers",
    ),
    (
        "infra-dependency",
        10,
        "Infrastructure & Dependency Testing",
        "Assess container network bindings, dependency health behavior, PostgreSQL/Redis exposure boundaries, and pinned packages.",
        "Docker Compose services, PostgreSQL, Redis, Python/Node dependencies",
    ),
)


def _get_alembic_revision(db: Session) -> str | None:
    try:
        version = db.scalar(text("SELECT version_num FROM alembic_version LIMIT 1"))
        return str(version) if version else None
    except SQLAlchemyError:
        return None


def get_system_health(db: Session, settings: Settings) -> AdminSystemHealthResponse:
    db_ok = check_database_connection()
    redis_ok = check_redis_connection()
    revision = _get_alembic_revision(db) if db_ok else None
    return AdminSystemHealthResponse(
        api_status="ok",
        database_status="connected" if db_ok else "unavailable",
        redis_status="connected" if redis_ok else "unavailable",
        environment=settings.ENVIRONMENT,
        app_version=settings.APP_VERSION,
        migration_revision=revision,
        checked_at=datetime.now(UTC),
    )


def _build_security_summary(db: Session) -> AdminSecuritySummary:
    auth_success = (
        db.scalar(
            select(func.count())
            .select_from(AuditLog)
            .where(AuditLog.action == "AUTH_LOGIN_SUCCESS")
        )
        or 0
    )
    failed_logins = (
        db.scalar(
            select(func.count())
            .select_from(AuditLog)
            .where(AuditLog.action == "AUTH_LOGIN_FAILED")
        )
        or 0
    )
    denials = (
        db.scalar(
            select(func.count())
            .select_from(AuditLog)
            .where(AuditLog.result == AuditResult.DENIED)
        )
        or 0
    )
    privileged = (
        db.scalar(
            select(func.count())
            .select_from(AuditLog)
            .where(
                AuditLog.category.in_([AuditCategory.ADMIN, AuditCategory.OPERATIONS])
            )
        )
        or 0
    )
    return AdminSecuritySummary(
        recent_auth_success_count=int(auth_success),
        failed_login_attempts_count=int(failed_logins),
        unauthorized_access_denials_count=int(denials),
        privileged_actions_count=int(privileged),
        security_findings_count=0,
        active_incidents_count=0,
        attack_lab_tests_executed=False,
    )


def get_admin_overview(db: Session, settings: Settings) -> AdminOverviewResponse:
    users = list(db.scalars(select(User)).all())
    stations = list(
        db.scalars(select(ChargingStation).options(selectinload(ChargingStation.chargers))).all()
    )
    chargers = [c for s in stations for c in s.chargers]
    total_sessions = int(
        db.scalar(select(func.count()).select_from(ChargingSession)) or 0
    )

    platform_overview = AdminPlatformOverview(
        total_users=len(users),
        ev_owners=sum(1 for u in users if u.role == UserRole.EV_OWNER),
        station_operators=sum(1 for u in users if u.role == UserRole.STATION_OPERATOR),
        administrators=sum(1 for u in users if u.role == UserRole.ADMIN),
        total_stations=len(stations),
        total_chargers=len(chargers),
        total_sessions=total_sessions,
    )

    infra_overview = AdminInfrastructureOverview(
        operational_stations=sum(
            1
            for s in stations
            if s.operational_status in {ChargerStatus.AVAILABLE, ChargerStatus.OCCUPIED}
        ),
        unavailable_stations=sum(
            1
            for s in stations
            if s.operational_status in {ChargerStatus.OFFLINE, ChargerStatus.MAINTENANCE}
        ),
        operational_chargers=sum(
            1 for c in chargers if c.status == ChargerStatus.AVAILABLE
        ),
        occupied_chargers=sum(
            1 for c in chargers if c.status == ChargerStatus.OCCUPIED
        ),
        unavailable_chargers=sum(
            1 for c in chargers if c.status == ChargerStatus.OFFLINE
        ),
        maintenance_chargers=sum(
            1 for c in chargers if c.status == ChargerStatus.MAINTENANCE
        ),
    )

    return AdminOverviewResponse(
        platform_overview=platform_overview,
        infrastructure_overview=infra_overview,
        application_health=get_system_health(db=db, settings=settings),
        security_summary=_build_security_summary(db=db),
    )


def _serialize_admin_user(db: Session, user: User) -> AdminUserItem:
    assigned = list(
        db.scalars(
            select(OperatorStationAssignment.station_id)
            .where(OperatorStationAssignment.operator_user_id == user.id)
            .order_by(OperatorStationAssignment.station_id)
        ).all()
    )
    return AdminUserItem(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=user.role,
        account_status=user.account_status,
        assigned_station_ids=assigned,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


def list_admin_users(
    db: Session,
    search: str | None = None,
    role: UserRole | None = None,
    account_status: AccountStatus | None = None,
) -> list[AdminUserItem]:
    stmt = select(User).order_by(User.created_at.desc())
    if role is not None:
        stmt = stmt.where(User.role == role)
    if account_status is not None:
        stmt = stmt.where(User.account_status == account_status)

    users = list(db.scalars(stmt).all())
    assignments = list(db.scalars(select(OperatorStationAssignment)).all())
    by_user: dict[str, list[str]] = {}
    for assign in assignments:
        by_user.setdefault(assign.operator_user_id, []).append(assign.station_id)

    q = search.strip().lower() if search else None
    results: list[AdminUserItem] = []
    for u in users:
        if q and q not in u.full_name.lower() and q not in u.email.lower() and q not in u.id.lower():
            continue
        results.append(
            AdminUserItem(
                id=u.id,
                full_name=u.full_name,
                email=u.email,
                role=u.role,
                account_status=u.account_status,
                assigned_station_ids=sorted(by_user.get(u.id, [])),
                created_at=u.created_at,
                updated_at=u.updated_at,
            )
        )
    return results


def update_admin_user_role(
    db: Session,
    actor: User,
    target_user_id: str,
    new_role: UserRole,
) -> AdminUserItem:
    target = db.get(User, target_user_id)
    if target is None:
        raise NotFoundException("User account was not found.")

    if target.id == actor.id and new_role != UserRole.ADMIN:
        raise ConflictException(
            message="Administrators cannot demote their own active ADMIN role.",
            code="SELF_ROLE_CHANGE_BLOCKED",
        )

    if target.role == UserRole.ADMIN and new_role != UserRole.ADMIN:
        active_admins = (
            db.scalar(
                select(func.count())
                .select_from(User)
                .where(
                    User.role == UserRole.ADMIN,
                    User.account_status == AccountStatus.ACTIVE,
                )
            )
            or 0
        )
        if active_admins <= 1:
            raise ConflictException(
                message="Cannot remove the last active ADMIN account from the platform.",
                code="LAST_ADMIN_PROTECTED",
            )

    prev_role = target.role
    target.role = new_role
    db.flush()

    record_audit_log(
        db,
        actor=actor,
        action="USER_ROLE_UPDATED",
        category=AuditCategory.ADMIN,
        resource_type="user",
        resource_id=target.id,
        result=AuditResult.SUCCESS,
        detail=f"Changed role for {target.email} from {prev_role.value} to {new_role.value}.",
    )
    db.commit()
    db.refresh(target)
    return _serialize_admin_user(db, target)


def update_admin_user_status(
    db: Session,
    actor: User,
    target_user_id: str,
    new_status: AccountStatus,
) -> AdminUserItem:
    target = db.get(User, target_user_id)
    if target is None:
        raise NotFoundException("User account was not found.")

    if target.id == actor.id and new_status != AccountStatus.ACTIVE:
        raise ConflictException(
            message="Administrators cannot suspend or disable their own active account.",
            code="SELF_STATUS_CHANGE_BLOCKED",
        )

    if target.role == UserRole.ADMIN and new_status != AccountStatus.ACTIVE:
        active_admins = (
            db.scalar(
                select(func.count())
                .select_from(User)
                .where(
                    User.role == UserRole.ADMIN,
                    User.account_status == AccountStatus.ACTIVE,
                )
            )
            or 0
        )
        if active_admins <= 1:
            raise ConflictException(
                message="Cannot disable the last active ADMIN account.",
                code="LAST_ADMIN_PROTECTED",
            )

    prev_status = target.account_status
    target.account_status = new_status
    db.flush()

    record_audit_log(
        db,
        actor=actor,
        action="USER_STATUS_UPDATED",
        category=AuditCategory.ADMIN,
        resource_type="user",
        resource_id=target.id,
        result=AuditResult.SUCCESS,
        detail=f"Changed account status for {target.email} from {prev_status.value} to {new_status.value}.",
    )
    db.commit()
    db.refresh(target)
    return _serialize_admin_user(db, target)


def list_admin_stations(db: Session) -> list[AdminStationItem]:
    stations = list(
        db.scalars(
            select(ChargingStation)
            .options(selectinload(ChargingStation.chargers))
            .order_by(ChargingStation.city.asc(), ChargingStation.name.asc())
        ).all()
    )
    assignments = list(db.scalars(select(OperatorStationAssignment)).all())
    operator_ids = {a.operator_user_id for a in assignments}
    operators_by_id: dict[str, User] = {}
    if operator_ids:
        for u in db.scalars(select(User).where(User.id.in_(operator_ids))).all():
            operators_by_id[u.id] = u

    by_station: dict[str, list[AdminStationAssignmentOperator]] = {}
    for assign in assignments:
        op_user = operators_by_id.get(assign.operator_user_id)
        if op_user is not None:
            by_station.setdefault(assign.station_id, []).append(
                AdminStationAssignmentOperator(
                    user_id=op_user.id,
                    full_name=op_user.full_name,
                    email=op_user.email,
                )
            )

    return [
        AdminStationItem(
            station=serialize_station(s),
            assigned_operators=by_station.get(s.id, []),
        )
        for s in stations
    ]


def assign_operator_to_station(
    db: Session,
    actor: User,
    station_id: str,
    operator_user_id: str,
) -> AdminStationItem:
    station = db.scalar(
        select(ChargingStation)
        .options(selectinload(ChargingStation.chargers))
        .where(ChargingStation.id == station_id)
    )
    if station is None:
        raise NotFoundException("Charging station was not found.")

    operator = db.get(User, operator_user_id)
    if operator is None:
        raise NotFoundException("Target operator account was not found.")
    if operator.role != UserRole.STATION_OPERATOR:
        raise AppException(
            message="Only accounts with the STATION_OPERATOR role can be assigned to manage a station.",
            status_code=400,
            code="INVALID_OPERATOR_ROLE",
        )

    existing = db.scalar(
        select(OperatorStationAssignment).where(
            OperatorStationAssignment.station_id == station_id,
            OperatorStationAssignment.operator_user_id == operator_user_id,
        )
    )
    if existing is not None:
        raise ConflictException(
            message="This operator is already assigned to the selected station.",
            code="OPERATOR_ALREADY_ASSIGNED",
        )

    db.add(
        OperatorStationAssignment(
            operator_user_id=operator.id,
            station_id=station.id,
        )
    )
    record_audit_log(
        db,
        actor=actor,
        action="OPERATOR_STATION_ASSIGNED",
        category=AuditCategory.ADMIN,
        resource_type="operator_station_assignment",
        resource_id=f"{station.id}:{operator.id}",
        station_id=station.id,
        result=AuditResult.SUCCESS,
        detail=f"Assigned operator {operator.email} to station {station.id}.",
    )
    db.commit()

    return next(item for item in list_admin_stations(db) if item.station.id == station_id)


def remove_operator_from_station(
    db: Session,
    actor: User,
    station_id: str,
    operator_user_id: str,
) -> None:
    assignment = db.scalar(
        select(OperatorStationAssignment).where(
            OperatorStationAssignment.station_id == station_id,
            OperatorStationAssignment.operator_user_id == operator_user_id,
        )
    )
    if assignment is None:
        raise NotFoundException("Operator station assignment was not found.")

    db.delete(assignment)
    record_audit_log(
        db,
        actor=actor,
        action="OPERATOR_STATION_UNASSIGNED",
        category=AuditCategory.ADMIN,
        resource_type="operator_station_assignment",
        resource_id=f"{station_id}:{operator_user_id}",
        station_id=station_id,
        result=AuditResult.SUCCESS,
        detail=f"Removed operator {operator_user_id} assignment from station {station_id}.",
    )
    db.commit()


def list_admin_chargers(
    db: Session,
    station_id: str | None = None,
    status_filter: ChargerStatus | None = None,
) -> list[OperatorChargerItem]:
    stmt = select(ChargingStation).options(selectinload(ChargingStation.chargers))
    if station_id:
        stmt = stmt.where(ChargingStation.id == station_id)
    stations = list(db.scalars(stmt.order_by(ChargingStation.name.asc())).all())

    open_rows = db.scalars(
        select(ChargingSession).where(
            ChargingSession.status.in_(
                [SessionStatus.AUTHORIZED, SessionStatus.ACTIVE, SessionStatus.PAUSED]
            )
        )
    ).all()
    open_by_charger = {row.charger_id: row for row in open_rows}

    items: list[OperatorChargerItem] = []
    for station in stations:
        for c in sorted(station.chargers, key=lambda item: item.id):
            if status_filter is not None and c.status != status_filter:
                continue
            active_sess = open_by_charger.get(c.id)
            maint = (
                "MAINTENANCE"
                if c.status == ChargerStatus.MAINTENANCE
                else "OFFLINE"
                if c.status == ChargerStatus.OFFLINE
                else "NORMAL"
            )
            items.append(
                OperatorChargerItem(
                    id=c.id,
                    station_id=c.station_id,
                    station_name=station.name,
                    charger_name=c.charger_name,
                    charger_type=c.charger_type,
                    connector_type=c.connector_type,
                    power_kw=c.power_kw,
                    status=c.status,
                    current_session_id=active_sess.id if active_sess else None,
                    current_session_status=active_sess.status if active_sess else None,
                    maintenance_status=maint,
                    updated_at=c.updated_at,
                )
            )
    return items


def list_admin_sessions(
    db: Session,
    station_id: str | None = None,
    status_filter: SessionStatus | None = None,
) -> list[SessionResponse]:
    stmt = select(ChargingSession).options(
        selectinload(ChargingSession.vehicle),
        selectinload(ChargingSession.station),
        selectinload(ChargingSession.charger),
    )
    if station_id:
        stmt = stmt.where(ChargingSession.station_id == station_id)
    if status_filter is not None:
        stmt = stmt.where(ChargingSession.status == status_filter)

    rows = db.scalars(stmt.order_by(ChargingSession.created_at.desc()).limit(200)).all()
    return [to_session_response(s) for s in rows]


def list_admin_audit_logs(
    db: Session,
    category: AuditCategory | None = None,
    result: AuditResult | None = None,
    search: str | None = None,
    limit: int = 100,
) -> list[AuditLogResponse]:
    stmt = select(AuditLog)
    if category is not None:
        stmt = stmt.where(AuditLog.category == category)
    if result is not None:
        stmt = stmt.where(AuditLog.result == result)

    rows = db.scalars(stmt.order_by(AuditLog.created_at.desc()).limit(limit)).all()
    q = search.strip().lower() if search else None
    results: list[AuditLogResponse] = []
    for row in rows:
        if (
            q
            and q not in row.action.lower()
            and q not in row.actor_email.lower()
            and q not in row.resource_type.lower()
            and q not in row.resource_id.lower()
            and q not in row.detail.lower()
        ):
            continue
        results.append(AuditLogResponse.model_validate(row))
    return results


def get_admin_security_overview(db: Session) -> AdminSecurityOverviewResponse:
    summary = _build_security_summary(db=db)
    recent_rows = db.scalars(
        select(AuditLog)
        .where(AuditLog.category.in_([AuditCategory.AUTH, AuditCategory.SECURITY]))
        .order_by(AuditLog.created_at.desc())
        .limit(25)
    ).all()
    return AdminSecurityOverviewResponse(
        summary=summary,
        recent_security_audit_logs=[
            AuditLogResponse.model_validate(row) for row in recent_rows
        ],
        events_module_note=(
            "Authentication and authorization audit entries are persisted in audit_logs. "
            "Dedicated SIEM telemetry correlation and rate-limit ingestion endpoints are scheduled for Phase 10."
        ),
        findings_module_note=(
            "No vulnerability findings exist prior to Phase 10 Red Team execution. "
            "Dedicated /api/v1/admin/security/findings APIs will persist confirmed and fixed findings in Phase 10."
        ),
        incidents_module_note=(
            "Incident response workflow persistence (/api/v1/admin/security/incidents) is structured in the UI "
            "and awaiting Phase 10 Blue Team backend endpoints."
        ),
    )


def get_attack_lab_status() -> AttackLabStatusResponse:
    categories = [
        AttackLabCategoryItem(
            id=cid,
            order=order,
            name=name,
            description=desc,
            scope=scope,
            test_case_count=0,
            status="NOT TESTED",
            last_execution=None,
        )
        for cid, order, name, desc, scope in _ATTACK_LAB_CATEGORIES
    ]
    return AttackLabStatusResponse(
        environment_designation="LOCAL AUTHORIZED TEST ENVIRONMENT",
        target_application="EVSafeInfra FastAPI + React Stack (Phase 9.5 Baseline)",
        lab_scope="Authorized local API, RBAC, IDOR, Session, Queue, Billing & Configuration Testing",
        phase_notice=(
            "Phase 9.5 establishes the privileged Attack Lab UI & RBAC boundary only. "
            "No vulnerability tests or exploit simulations have been executed yet (Phase 10)."
        ),
        tests_executed=False,
        total_categories=len(categories),
        total_test_cases=0,
        categories=categories,
    )

