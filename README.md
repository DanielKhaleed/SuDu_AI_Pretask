# Production Order Dashboard

A small module for SuDu AI's ERP platform: manufacturing managers can **list, create and update production orders**, with a mock AI **priority score** that shows what to work on next.

> **Live demo:** https://su-du-ai-pretask.vercel.app — backend: https://sudu-ai-pretask.onrender.com/api/health
> Login: `admin` / _(see DEMO_PASSWORD in Render env vars)_
> ⚠ Free tier backend spins down after inactivity — first request may take ~30s to wake up.

---

## Quick start

Requirements: **Node.js 20+** and npm.

```bash
# 1. Backend (http://localhost:3000)
cd server
npm install
npm run seed      # optional: inserts sample orders
npm run dev

# 2. Frontend (http://localhost:5173), in a second terminal
cd client
npm install
npm run dev
```

Run the tests:

```bash
cd server && npm test   # Jest + Supertest
cd client && npm test   # Vitest + Vue Test Utils
```

### Environment variables

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `PORT` | server | `3000` | API port |
| `DB_PATH` | server | `server/data/orders.db` | SQLite file location |
| `CORS_ORIGIN` | server | `*` | Allowed frontend origin in production |
| `VITE_API_URL` | client | _(empty: uses the Vite proxy)_ | Backend URL when deployed |

---

## API

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| `GET` | `/api/orders?limit=20&offset=0&status=Pending` | none | `200` `{ data, pagination }` | `400` bad query |
| `POST` | `/api/orders` | `{ productName, quantity, dueDate }` | `201` `{ data }` | `400` validation |
| `PATCH` | `/api/orders/:id` | `{ status }` | `200` `{ data }` | `400` bad status, `404` unknown id, `409` disallowed transition |

All errors use one shape: `{ "error": { "code", "message", "details?" } }`.

**Status lifecycle:** `Pending ⇄ In Progress → Completed` (Completed is final).

---

## Architecture

```mermaid
flowchart LR
  subgraph Client [Vue 3 SPA]
    C1[Components] --> C2[Pinia store] --> C3[API client]
  end
  C3 -- HTTP/JSON --> R
  subgraph Server [Express API]
    R[Routes + zod validation] --> Ctl[Controller] --> S[Service<br/>business rules, priority] --> Repo[Repository<br/>SQL only]
  end
  Repo --> DB[(SQLite)]
```

- **Routes / validation:** check the request shape and reject bad input early.
- **Controller:** translates HTTP into service calls. No business logic.
- **Service:** status transitions and priority scoring. No HTTP, no SQL.
- **Repository:** the only layer that knows about the database.
- `createApp({ db })` wires these together, so tests inject an in-memory DB.

---

## Technical choices

- **Vue 3 + Composition API + Pinia:** Vue 3's Composition API keeps related logic together (state, fetching, error handling) in a single `<script setup>` block rather than scattered across Options API properties. Pinia is Vue's official state store — it has a simpler API than Vuex, first-class TypeScript inference, and DevTools time-travel debugging. For a focused module like this dashboard it hits the right balance: not as heavy as a full meta-framework, but structured enough to scale.

- **Express:** Minimal, explicit, and easy to test. The factory pattern (`createApp({ db })`) means the entire app can be constructed with a dependency injected at the top — no global singletons, no need to mock `require`. Every layer is a plain function, so unit-testing any slice in isolation is straightforward.

- **SQLite (better-sqlite3):** Zero infrastructure for a pre-task — no Docker, no connection strings, no migration tool setup. `better-sqlite3` is synchronous, which makes repository code simpler (no async/await noise in pure data-access code) and faster for small workloads. WAL mode is enabled for safe concurrent reads. Swapping to Postgres means changing one file (`server/src/db/index.js`) — the service and controller layers never touch SQL.

- **Zod:** Validates at the HTTP boundary, coerces types (query-param strings to numbers), and generates structured error messages without manual `if/else` chains. The `400` responses the API returns come directly from Zod's issue list, so clients always get a consistent error shape.

- **Jest + Supertest / Vitest:** Supertest lets the API tests exercise the full stack — middleware, routing, validation, business logic, and SQLite — without mocking anything. Each test spins up a fresh `:memory:` database, so tests are isolated, fast, and require no teardown. Vitest is the natural choice for Vite-based frontends; it shares the same config and module resolution as the build, so there are no surprises between test and production behaviour.

---

## Testing strategy

- **API integration tests** (`server/tests/orders.api.test.js`) run the full HTTP stack against a fresh in-memory SQLite database per test — no mocks. They cover happy paths (201 on create, 200 on status update), all validation failure cases (zero quantity, negative quantity, past due date, missing product name, malformed JSON), not-found (404), and disallowed status transitions (409). Using a real in-memory database means the tests catch SQL mistakes, constraint violations and migration issues that mocks would silently miss.
- **Unit tests** (`server/tests/priority.test.js`) cover the pure priority-score function in isolation with a fixed `now` date so scores are deterministic regardless of when the tests run.
- **Component tests** (`client/tests/OrderTable.spec.js`, `OrderForm.spec.js`) verify that the table renders orders, shows the correct empty state, and emits the right events when status buttons are clicked.

---

## Scalability and future work

**Already in place:**
- Server-side pagination with `limit`/`offset` so the API never returns unbounded rows.
- Indexes on `status` and `due_date` for the most common filter and sort patterns.
- Stateless API — the server holds no session state, so you can run multiple instances behind a load balancer today.
- Repository pattern — the entire database layer is one file. Swapping SQLite for Postgres is a one-file change; every layer above it stays the same.

**Extending to microservices:**

The current architecture is already structured for this. Because business logic is isolated in the service layer and all persistence goes through the repository, splitting order management into its own service requires three steps:

1. **Extract the order service** into a standalone Node.js process with its own Postgres database. It exposes the same REST contract (`/api/orders`) so no frontend changes are needed.
2. **Add an API gateway** (e.g. Nginx or AWS API Gateway) in front of all services. The frontend talks to one URL; the gateway routes `/api/orders` to the order service, `/api/auth` to an auth service, etc.
3. **Replace direct calls with events** for cross-service communication. When an order status changes, the order service publishes an `OrderStatusChanged` event to a message queue (RabbitMQ, Kafka, or AWS SQS). Downstream services — inventory, billing, notifications — subscribe and react independently. This removes tight coupling: the order service doesn't need to know about billing, and billing doesn't need to call the order service synchronously.

The key design decision that makes this easy here: the service layer has no HTTP code and the repository has no business logic. Neither needs to change when the transport layer moves from in-process function calls to network calls.

---

## Assumptions

- One user role (manager), no authentication in the base scope. The brief didn't specify roles, so I kept it simple and noted JWT as an optional extension.
- Due dates are calendar dates (no time component), compared in UTC, and cannot be in the past when an order is created.
- Quantity is a whole number from 1 to 1,000,000.
- Orders cannot be deleted — ERP systems need an audit trail. If removal is required, a soft-delete (`archived` flag + filter) is the correct pattern, not a hard `DELETE`.
- The priority score is a weighted heuristic (urgency 70%, volume 30%) standing in for a real ML model. The scoring logic is isolated in a single pure function (`server/src/domain/priority.js`) so it can be replaced without touching the API or the frontend.


- **Priority threshold discovery:** The initial badge threshold for "High" was set at ≥70. After testing with real data I found that an order due tomorrow with a small quantity could never reach 70 — the maximum urgency contribution alone (1 day left) is `0.7 × (1 - 1/30) × 100 = 67.67`. To exceed 70 purely from urgency, the order would need to already be overdue. I lowered the High threshold to ≥65 so that genuinely urgent upcoming orders display correctly. This is a good example of why heuristic weights and thresholds need validation against real data, not just unit tests with synthetic inputs.

---

## How this supports SuDu AI's goal of automating 80% of routine operations

Right now, manufacturing managers often start the day asking: "What do I work on first?" The answer usually comes from checking emails, calling colleagues, or scanning a spreadsheet — all manual, time-consuming steps that are easy to get wrong. This dashboard eliminates that routine entirely. When a new order lands, the system automatically calculates a priority score based on how urgent the deadline is and how large the order is. Managers open the dashboard and immediately see which orders are high priority, what stage each one is in, and what the next action should be — no meetings, no spreadsheets, no guesswork. Status transitions are enforced by the system, so an order can't accidentally jump from Pending to Completed, and every change is recorded. The result is that the routine work of deciding *what to do next* gets automated, freeing managers to focus on the decisions that actually need human judgement.

---

## AI Usage Log

See [AI_USAGE_LOG.md](AI_USAGE_LOG.md).
