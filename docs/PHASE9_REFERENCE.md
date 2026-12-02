# EVSafeInfra — Phase 9 Architecture & Technical Reference

This document summarizes the core functional application implemented in **Phase 9** on top of the Phase 8 FastAPI + SQLAlchemy 2.x + Alembic + Redis foundation and the React + TypeScript frontend.

---

## 1. High-Level Architecture

EVSafeInfra follows a **modular monolith** architecture on the backend (`backend/app/modules/*`) paired with a **feature-based React + TanStack Query frontend** (`src/features/*`).

```text
React Frontend (Vite + TypeScript + TanStack Query)
   │  Authorization: Bearer <HS256 JWT>
   ▼
FastAPI API v1 (/api/v1/*)
   ├── /auth       → Argon2id hashing, HS256 JWT issue/verify, Redis jti revocation
   ├── /vehicles   → Owner vehicle CRUD, registration regex validation, review workflow
   ├── /stations   → Filterable station/charger discovery, vehicle compatibility, operator status updates
   ├── /sessions   → Server-authoritative state machine, atomic conditional reservation, deterministic tick simulation
   ├── /queue      → Duplicate-safe station queue, position compaction, auto-call on charger release
   └── /billing    → Decimal(12, 2) transaction ledger, 1:1 session receipts, simulated operational notes
   │
   ▼
PostgreSQL (SQLAlchemy 2.x ORM + Alembic) & Redis (JWT revocation + health monitoring)
```

---

## 2. Database Schema Overview (8 Tables)

Managed via Alembic migration `backend/alembic/versions/e7343704bd39_core_ev_operations_schema.py`:

| Table | Model Class | Key Columns & Integrity Constraints |
| :--- | :--- | :--- |
| `users` | `User` | UUID PK, normalized unique `email`, Argon2id `password_hash`, `role` (`EV_OWNER`, `STATION_OPERATOR`, `ADMIN`), `account_status` (`ACTIVE`, `SUSPENDED`, `DISABLED`) |
| `vehicles` | `Vehicle` | UUID PK, FK `owner_user_id -> users.id`, unique `(owner_user_id, registration_number)`, specs (`battery_capacity_kwh`, `connector_type`, `max_charging_power_kw`), `verification_status` (`DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`) |
| `charging_stations` | `ChargingStation` | String PK (`STN-*`), coordinates, `operational_status`, `ac_price_per_kwh`, `dc_price_per_kwh`, JSON `amenities`, `rating` |
| `chargers` | `Charger` | String PK (`*-C1`...), FK `station_id -> charging_stations.id`, `charger_type` (`AC`/`DC`), `power_kw`, `connector_type`, `status` (`AVAILABLE`, `OCCUPIED`, `OFFLINE`, `MAINTENANCE`) |
| `operator_station_assignments` | `OperatorStationAssignment` | UUID PK, unique `(operator_user_id, station_id)` scoping `STATION_OPERATOR` write permissions |
| `charging_sessions` | `ChargingSession` | UUID PK, FKs to `users`, `vehicles`, `charging_stations`, `chargers`, unique `(user_id, idempotency_key)`, `status`, `effective_power_kw`, `accumulated_active_seconds`, `energy_consumed_kwh`, `rate_per_kwh`, `estimated_cost`, `final_cost`, `is_simulated` |
| `charging_queue_entries` | `ChargingQueueEntry` | UUID PK, FKs to `users`, `vehicles`, `charging_stations`, `preferred_charger_type`, `status` (`WAITING`, `CALLED`, `CANCELLED`, `SERVED`, `EXPIRED`), `position`, `joined_at`, `called_at`, `expires_at` |
| `transactions` | `Transaction` | UUID PK, unique `receipt_number` (`RCP-*`), unique FK `session_id -> charging_sessions.id` (1:1 ledger guarantee), `energy_charge_inr`, `session_fee_inr`, `total_amount_inr`, `status`, `is_simulated` |

---

## 3. Authentication & Security Design

- **Password Hashing (`backend/app/core/security.py`)**: Uses `argon2-cffi` (`PasswordHasher`) for Argon2id password hashing and verification. Never stores or logs plaintext passwords.
- **JWT Signing & Claims**: HS256 signed JWTs containing `sub` (user ID), `role`, `iss` (`evsafeinfra`), `iat`, `exp` (`JWT_ACCESS_TOKEN_EXPIRE_MINUTES`), and unique `jti`. Tokens without `exp`, unsigned tokens (`alg=none`), expired tokens, or mismatched issuers are rejected with `401 Unauthorized`.
- **Token Revocation**: `POST /api/v1/auth/logout` revokes the token's `jti` in Redis (`revoked_jti:<jti>`) with remaining TTL, falling back to a process-local timed cache when Redis is unavailable.
- **Frontend Token Handling (`src/services/auth/tokenStore.ts`, `src/services/http.ts`)**: Stores the access token in `sessionStorage` (`evsafeinfra.access_token`) + React state, injects `Authorization: Bearer <token>` on API calls, and triggers automatic session cleanup + redirect handling on HTTP `401`.
- **Public Registration Hardening**: `POST /api/v1/auth/register` always creates accounts with `UserRole.EV_OWNER` and ignores client-supplied role fields.

---

## 4. Role-Based Access Control (RBAC) Matrix

Defined in `backend/app/core/rbac.py`:

| Permission | `EV_OWNER` | `STATION_OPERATOR` | `ADMIN` | Enforcement Notes |
| :--- | :---: | :---: | :---: | :--- |
| `vehicle:manage_own` | Yes | No | Yes | Owners can only read/edit/delete their own vehicles |
| `station:read` | Yes | Yes | Yes | Authenticated users can browse stations & chargers |
| `station:manage_assigned` | No | Yes | Yes | Operators must have a matching `OperatorStationAssignment` row for the target station (`403` otherwise) |
| `session:initiate` | Yes | No | Yes | Requires `VERIFIED` vehicle, compatible `AVAILABLE` charger, no active session on vehicle |
| `session:read_own` | Yes | No | Yes | Owners can only read/control/simulate their own sessions |
| `queue:manage_own` | Yes | No | Yes | Owners can join/view/cancel/convert their own queue entries |
| `billing:read_own` | Yes | No | Yes | Owners can only view their own transactions and receipts |
| `admin:access` | No | No | Yes | Required for vehicle verification decisions (`/vehicles/{id}/review`) |

---

## 5. Core Domain Logic

### Vehicle Lifecycle & Eligibility
- Supports Indian standard & BH-series registration formatting (`MH 12 AB 1234`, `24 BH 1234 AA`) normalized to uppercase single-spaced strings.
- Workflow: `DRAFT` -> `SUBMITTED` -> (`UNDER_REVIEW` | `VERIFIED` | `REJECTED` via admin review).
- Editing technical specs (`connector_type`, `max_charging_power_kw`, `battery_capacity_kwh`) or `registration_number` on a `VERIFIED` vehicle resets `verification_status` back to `SUBMITTED` to require re-verification.

### Charging Session State Machine & Deterministic Simulation
- **Atomic Charger Reservation**: Starting or authorizing a session performs a conditional SQL update (`UPDATE chargers SET status = 'OCCUPIED' WHERE id = :charger_id AND status = 'AVAILABLE'`) so concurrent requests cannot double-book the same physical bay.
- **Effective Power & Energy Calculation**:
  - `effective_power_kw = min(charger.power_kw, vehicle.max_charging_power_kw)`
  - Each `POST /api/v1/sessions/{id}/tick` advances simulated active runtime by `SIMULATION_INTERVAL_SECONDS * SIMULATION_TIME_SCALE` seconds (default `10s * 60 = 600` simulated seconds = `10` simulated minutes).
  - Energy delivered uses `Decimal` arithmetic quantized to `0.0001` kWh: `effective_power_kw * simulated_seconds / 3600`.
  - Cost uses `Decimal` arithmetic (`ROUND_HALF_UP`) quantized to `0.01` INR.

### Station Queue Management
- Requires a `VERIFIED` vehicle and a station that has compatible chargers matching the vehicle connector (and optional `AC`/`DC` preference) and is not `OFFLINE`/`MAINTENANCE`.
- Prevents duplicate `WAITING` or `CALLED` queue entries per `(user_id, station_id, vehicle_id)` and rejects queueing if the vehicle already has an open charging session.
- Cancelling a waiting entry compacts remaining `WAITING` queue positions (`1, 2, ...`).
- Completing or cancelling a session releases its charger back to `AVAILABLE` and automatically promotes the first matching `WAITING` entry at that station to `CALLED` (with a reservation expiry window). Station Operators (for assigned stations) and Admins can also advance queues via `POST /api/v1/queue/stations/{station_id}/advance`.

### Simulated Billing & Receipts
- When `POST /api/v1/sessions/{id}/complete` executes, a single `Transaction` (`is_simulated=True`) is created in the same database transaction with `session_id` unique constraint enforcement, `total_amount_inr = energy_charge_inr + session_fee_inr` (currency `INR`), and a unique receipt number (`RCP-...`).

---

## 6. API Endpoint Reference (`/api/v1`)

| Module | Method & Path | Description |
| :--- | :--- | :--- |
| **System** | `GET /`, `GET /health`, `GET /api/v1/health` | Safe metadata and DB/Redis health checks |
| **Auth** | `POST /api/v1/auth/register` | Register a new `EV_OWNER` account and return access token |
| **Auth** | `POST /api/v1/auth/login` | Authenticate user credentials and issue HS256 JWT |
| **Auth** | `GET /api/v1/auth/me` | Return authenticated user profile |
| **Auth** | `POST /api/v1/auth/logout` | Revoke current JWT `jti` via Redis/cache |
| **Vehicles** | `GET /api/v1/vehicles`, `POST /api/v1/vehicles` | List or register owner vehicles |
| **Vehicles** | `GET / PATCH / DELETE /api/v1/vehicles/{vehicle_id}` | Inspect, update (with re-verification guard), or delete own vehicle |
| **Vehicles** | `POST /api/v1/vehicles/{vehicle_id}/submit` | Submit a `DRAFT` or `REJECTED` vehicle for verification |
| **Vehicles** | `POST /api/v1/vehicles/{vehicle_id}/review` | Admin review (`UNDER_REVIEW`, `VERIFIED`, `REJECTED`) |
| **Stations** | `GET /api/v1/stations` | Search/filter stations (`search`, `city`, `locality`, `connector`, `charger_type`, `min_power_kw`, `max_power_kw`, `status`, `max_price`, `vehicle_id`, `compatible_only`) |
| **Stations** | `GET /api/v1/stations/{station_id}` | Detailed station view with optional vehicle compatibility evaluation |
| **Stations** | `GET /api/v1/stations/{station_id}/chargers` | List chargers belonging to a station |
| **Stations** | `PATCH /api/v1/stations/{station_id}/chargers/{charger_id}/status` | Update charger status (assigned `STATION_OPERATOR` or `ADMIN`) |
| **Sessions** | `GET /api/v1/sessions`, `GET /api/v1/sessions/active` | List owner's sessions or fetch current active/paused/authorized session |
| **Sessions** | `POST /api/v1/sessions` | Reserve charger and optionally start simulated session immediately |
| **Sessions** | `GET /api/v1/sessions/{session_id}` | Fetch specific session detail |
| **Sessions** | `POST /api/v1/sessions/{session_id}/start \| pause \| resume \| tick \| complete \| cancel` | Control session lifecycle, advance simulation tick, generate billing ledger, or release charger |
| **Queue** | `GET /api/v1/queue`, `POST /api/v1/queue` | List own queue entries or join a station queue |
| **Queue** | `POST /api/v1/queue/{queue_id}/cancel` | Cancel a waiting/called entry and compact queue positions |
| **Queue** | `POST /api/v1/queue/{queue_id}/start-session` | Claim a `CALLED` queue slot on a compatible available charger |
| **Queue** | `GET /api/v1/queue/stations/{station_id}` | View active queue entries at a station |
| **Queue** | `POST /api/v1/queue/stations/{station_id}/advance` | Advance waiting queue at a station (assigned `STATION_OPERATOR` or `ADMIN`) |
| **Billing** | `GET /api/v1/billing/summary` | Aggregate owner energy, spend, session count, and average cost |
| **Billing** | `GET /api/v1/billing/transactions` | List owner's simulated billing transactions |
| **Billing** | `GET /api/v1/billing/receipts`, `GET /api/v1/billing/receipts/{transaction_id}`, `GET /api/v1/billing/sessions/{session_id}` | List or retrieve detailed itemized receipts (`INR`) |

---

## 7. Known Phase 9 Scope & Limitations

- **Simulated Telemetry & Billing Only**: Energy consumption (`POST /sessions/{id}/tick`) and `Transaction` records (`is_simulated=True`) are deterministic software simulations. No real OCPP charger hardware or real payment gateway is connected.
- **No Phase 10+ Security Lab Yet**: Attack Lab, Red Team testing tools, live WebSocket telemetry streaming, and SIEM/SOC incident response modules are intentionally out of scope for Phase 9.
- **Host Verification Environment**: During Phase 9 validation on this workstation, the Docker daemon was not running, so backend tests ran against SQLite via Alembic `upgrade head` (`26 passed`), while PostgreSQL & Redis Docker Compose configurations were validated structurally (`docker-compose config -q`).

