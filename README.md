# EVSafeInfra

**Secure EV Charging Infrastructure Management & Cybersecurity Platform**  
*Secure Charging. Intelligent Infrastructure. Trusted Mobility.*

---

## Role-Based Architecture (Phase 9.5)

EVSafeInfra separates the platform into three independent, role-enforced application environments backed by authoritative server-side RBAC in PostgreSQL/SQLite:

| Role | Default Route | Environment | Authorization Scope |
| :--- | :--- | :--- | :--- |
| `EV_OWNER` | `/app/dashboard` | **EV Owner Portal** | Own vehicles, station discovery, own simulated charging sessions, queue entries, and simulated billing/receipts |
| `STATION_OPERATOR` | `/operator/overview` | **Station Operator Command Centre** | Only stations explicitly assigned via `operator_station_assignments`; charger status control, assigned station sessions, queue advance, maintenance view, and scoped audit activity |
| `ADMIN` | `/admin/overview` | **Admin & Security Command Centre** | Platform-wide overview, user role/status governance (self-lockout protected), station & operator assignment management, system health, audit logs, Security Operations, and Attack Lab (Red Team) |

> **Security Boundary Rule:** Frontend route guards ([ProtectedRoute.tsx](./src/features/auth/components/ProtectedRoute.tsx)) enforce UX separation and render `/forbidden` on cross-role navigation, while backend FastAPI dependencies (`require_roles`, `require_permission`, `ensure_station_access`) independently enforce authorization on every API call and record denials in `audit_logs`.

---

## Repository Layout

- `src/features/owner-portal/` — EV Owner Portal (`/app/*`)
- `src/features/operator-portal/` — Station Operator Command Centre (`/operator/*`)
- `src/features/admin-portal/` — Administrator, Security Operations & Attack Lab Command Centre (`/admin/*`)
- `src/config/roles.ts` — Centralized frontend role definitions and role-route helpers
- `tests/` — Frontend role-routing and guard tests (`npm test`)
- `backend/` — FastAPI modular monolith (`auth`, `vehicles`, `stations`, `sessions`, `queue`, `billing`, `operator`, `admin`, `audit`), Alembic migrations, and Pytest suite
- `docs/` — Technical references ([PHASE9_REFERENCE.md](./docs/PHASE9_REFERENCE.md), [PHASE9_5_REFERENCE.md](./docs/PHASE9_5_REFERENCE.md))

---

## Local Test Accounts & Provisioning

Never store production credentials in source files. Local development accounts are provisioned idempotently via `backend/app/database/seed.py`:

```bash
cd backend
alembic upgrade head
python -m app.database.seed
```

Seeded local test credentials (for development & testing only):

| Role | Email | Password | Seeded Scope |
| :--- | :--- | :--- | :--- |
| `EV_OWNER` | `owner@evsafeinfra.dev` | `DemoOwner1!` | Verified Tata Nexon.ev (`CCS2`), Under-Review MG ZS EV (`CCS2`) |
| `STATION_OPERATOR` | `operator@evsafeinfra.dev` | `DemoOperator1!` | Assigned strictly to `STN-GUR-001` & `STN-MUM-005` |
| `ADMIN` | `admin@evsafeinfra.dev` | `DemoAdmin1!` | Full platform administration, Audit Logs, Security Ops & Attack Lab |

Public sign-ups (`POST /api/v1/auth/register`) always create `EV_OWNER` accounts regardless of client-supplied role fields.

---

## Environment Setup & Running Locally

### Option A: Local Backend (SQLite Quickstart) + Vite Frontend

```bash
# Terminal 1 — Backend
cd backend
cp .env.example .env
sed -i '' 's|^DATABASE_URL=.*|DATABASE_URL=sqlite:////tmp/evsafeinfra_dev.db|' .env
source .venv/bin/activate
alembic upgrade head
python -m app.database.seed
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

```bash
# Terminal 2 — Frontend
cp .env.example .env
npm install
npm run dev
```

Open **`http://localhost:5173`** (`http://127.0.0.1:8000/docs` for Swagger UI in development mode).

### Option B: Docker Compose (PostgreSQL + Redis + Backend)

```bash
docker compose up -d --build
docker compose exec backend alembic upgrade head
docker compose exec backend python -m app.database.seed
npm install && npm run dev
```

---

## Feature Implementation Matrix (Phase 9.5)

- **Backend-Implemented & Database-Persisted**:
  - Argon2id + HS256 JWT authentication + Redis/fallback logout revocation
  - Role-based routing (`/app/*`, `/operator/*`, `/admin/*`, `/unauthorized`, `/forbidden`)
  - Owner vehicles, station discovery, simulated charging sessions, queue & simulated billing/receipts
  - Operator overview, assigned stations, station detail, charger status transitions, sessions, queue advance, and station-scoped audit activity
  - Admin overview, user role/status management (self-lockout protected), station operator assignments, platform chargers/sessions, `audit_logs`, sanitized `system-health`, and `ADMIN`-only Attack Lab status/categories metadata
- **UI Structure Only (Phase 10+ Backend Pending — Zero Fake Data)**:
  - Operator Maintenance work-order tickets (`/operator/maintenance` — live `MAINTENANCE`/`OFFLINE` charger statuses & audit logs are real; ticket scheduling is UI-only)
  - Security Events SIEM stream (`/admin/security/events` — auth/security `audit_logs` are real; SIEM ingestion/alert rules pending Phase 10)
  - Security Findings (`/admin/security/findings`), Incident Management (`/admin/security/incidents`), and Attack Lab Test Cases / Executions / Lab Findings / Reports (`/admin/security/attack-lab/*`) — clean empty states awaiting Phase 10 assessment execution
- **Demo / Simulated Fixtures**:
  - 15 fictional EV charging stations and deterministic energy/cost session simulation (`is_simulated=true`).

---

## Testing & Verification Commands

```bash
# Backend Pytest Suite (SQLite + Alembic migrations)
cd backend && .venv/bin/pytest

# Frontend TypeScript check, Role-Routing tests, and Production build
npm run typecheck
npm test
npm run build
```

---

## Documentation

- [Phase 9 Reference](./docs/PHASE9_REFERENCE.md)
- [Phase 9.5 Role-Based Command Centre & Security Reference](./docs/PHASE9_5_REFERENCE.md)
