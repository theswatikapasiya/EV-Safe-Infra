# EVSafeInfra — Phase 9.5 Technical Reference

**Role-Based Command Centre, Station Operator Dashboard, Admin Dashboard & Attack Lab Foundation**

---

## 1. Role & Authorization Architecture

### Authoritative Roles
1. `EV_OWNER` — Lands at `/app/dashboard` (`data-theme="owner"` light green/emerald design system).
2. `STATION_OPERATOR` — Lands at `/operator/overview` (`data-theme="command"` dark navy/charcoal/cyan operations console).
3. `ADMIN` — Lands at `/admin/overview` (`data-theme="command"` dark navy/charcoal/slate + restrained red/orange SOC interface).

### Backend Enforcement (`backend/app/core/rbac.py` & `backend/app/modules/auth/dependencies.py`)
- `require_roles(*allowed_roles)` and `require_permission(permission)` enforce endpoint boundaries independently of frontend state.
- `ensure_station_access(db, current_user, station_id)` validates station existence (`404`) and verifies `OperatorStationAssignment` (`403`) for `STATION_OPERATOR`, writing an `AUTHZ_STATION_ACCESS_DENIED` entry to `audit_logs` upon refusal.
- Client-supplied `role` values in registration or browser storage edits have zero privilege effect; `get_current_user` re-loads the authoritative `User` record from the database on every request.

### Persistent Audit Logging (`audit_logs`)
- Added via Alembic migration `backend/alembic/versions/9e1f6c81e53b_add_audit_logs_table.py`.
- Captures `AUTH_REGISTER`, `AUTH_LOGIN_SUCCESS`, `AUTH_LOGIN_FAILED`, `AUTH_LOGIN_BLOCKED_INACTIVE`, `AUTH_LOGOUT`, `CHARGER_STATUS_UPDATED`, `QUEUE_ADVANCED`, `VEHICLE_REVIEWED`, `USER_ROLE_UPDATED`, `USER_STATUS_UPDATED`, `OPERATOR_STATION_ASSIGNED`, `OPERATOR_STATION_UNASSIGNED`, `AUTHZ_STATION_ACCESS_DENIED`, and `AUTHZ_SESSION_ACCESS_DENIED`.
- Never records passwords, JWT strings, secret keys, or database DSNs.

---

## 2. Route Trees

### EV Owner Portal (`/app/*`)
Preserved unchanged in layout and functionality under `<ProtectedRoute allowedRoles={['EV_OWNER']}>`:
`/app/dashboard`, `/app/vehicles`, `/app/vehicles/register`, `/app/stations`, `/app/stations/:stationId`, `/app/sessions`, `/app/billing`, `/app/receipts`, `/app/profile`, `/app/settings`.

### Station Operator Command Centre (`/operator/*`)
Guarded by `<ProtectedRoute allowedRoles={['STATION_OPERATOR']}>`:
- `/operator/overview` — Station & charger KPIs, charging operation counts, real alerts, assigned stations, scoped audit feed.
- `/operator/stations` — Search, filter, and sort assigned stations only.
- `/operator/stations/:stationId` — Station info, chargers, active sessions, queue advance, maintenance summary, operational audit history.
- `/operator/chargers` — Filterable bay table with server-validated status actions (`AVAILABLE`, `OFFLINE`, `MAINTENANCE`) and confirmation dialogs.
- `/operator/sessions` — Filterable sessions across assigned stations with inspection modal.
- `/operator/queue` — Active queue entries + backend-validated `Advance Queue` action.
- `/operator/maintenance` — Live `MAINTENANCE`/`OFFLINE` bays + audit history + explicit API disclosure for future work-order tickets.
- `/operator/activity` — Real backend `audit_logs` scoped to assigned stations.
- `/operator/profile`, `/operator/settings` — Operator identity & placeholder preferences.

### Administrator & Security Command Centre (`/admin/*`)
Guarded by `<ProtectedRoute allowedRoles={['ADMIN']}>`:
- `/admin/overview` — Platform metrics, infrastructure metrics, service health, and real audit-based security counts.
- `/admin/users` — User search/filter, role & status controls with self-lockout and last-admin protection.
- `/admin/stations` — Global stations + `POST/DELETE` `STATION_OPERATOR` assignments.
- `/admin/chargers` — Global charger inventory & status controls.
- `/admin/sessions` — Global session inspection.
- `/admin/security` — Security Operations overview & navigation hub.
- `/admin/security/events` — Auth/security audit entries + SIEM ingestion taxonomy/API spec.
- `/admin/security/findings` — Findings classification schema (`CONFIRMED`, `UNCONFIRMED`, `FIXED`, `FALSE POSITIVE`) awaiting Phase 10.
- `/admin/security/incidents` — Incident response lifecycle structure (`OPEN`, `INVESTIGATING`, `CONTAINED`, `RESOLVED`, `CLOSED`) awaiting Phase 10.
- `/admin/security/attack-lab/*` — `ADMIN`-only Red Team foundation (`overview`, `categories`, `test-cases`, `executions`, `findings`, `reports`) labeled `LOCAL AUTHORIZED TEST ENVIRONMENT` with 10 standardized categories (`NOT TESTED`).
- `/admin/audit-logs` — Searchable/filterable persistent `audit_logs`.
- `/admin/system-health` — Safe API, Database, Redis, and Alembic revision telemetry.
- `/admin/settings` — Admin account details & config boundary notice.

---

## 3. Backend Endpoints Added in Phase 9.5

### Operator (`/api/v1/operator/*`)
- `GET /operator/overview`
- `GET /operator/stations`
- `GET /operator/stations/{station_id}`
- `GET /operator/chargers`
- `PATCH /operator/chargers/{charger_id}/status`
- `GET /operator/sessions`
- `GET /operator/sessions/{session_id}`
- `GET /operator/queue`
- `POST /operator/queue/stations/{station_id}/advance`
- `GET /operator/maintenance`
- `GET /operator/activity`

### Administration & Security (`/api/v1/admin/*`)
- `GET /admin/overview`
- `GET /admin/users`, `PATCH /admin/users/{user_id}/role`, `PATCH /admin/users/{user_id}/status`
- `GET /admin/stations`, `POST /admin/stations/{station_id}/assignments`, `DELETE /admin/stations/{station_id}/assignments/{user_id}`
- `GET /admin/chargers`, `GET /admin/sessions`
- `GET /admin/audit-logs`, `GET /admin/system-health`
- `GET /admin/security/overview`
- `GET /admin/security/attack-lab/status`, `GET /admin/security/attack-lab/categories`

