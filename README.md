# Production Order Dashboard

A small module for SuDu AI's ERP platform: manufacturing managers can **list, create and update production orders**, with a mock AI **priority score** that shows what to work on next.

> Live demo: _TODO: add URL once deployed_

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

<!-- TODO: put these in your own words. The reviewers grade "Leadership and Ownership" on how you justify decisions. -->

- **Vue 3 + Composition API + Pinia:** _why_
- **Express:** _why_
- **SQLite (better-sqlite3):** _why, and what changes for Postgres_
- **zod:** _why_
- **Jest + Supertest / Vitest:** _why_

---

## Testing strategy

<!-- TODO: expand -->

- **API tests** (`server/tests/orders.api.test.js`) run against a fresh in-memory SQLite DB per test, covering happy paths, validation (400), not found (404), disallowed transitions (409) and malformed JSON.
- **Unit tests** (`server/tests/priority.test.js`) cover the pure priority-score function with a fixed "now" so results are deterministic.
- **Component test** (`client/tests/OrderTable.spec.js`) checks rendering, the empty state and emitted events.

---

## Scalability and future work

<!-- TODO: write in your own words. Starting points: -->

- Already in place: server-side pagination, indexes on `status` and `due_date`, a stateless API (can be scaled horizontally), and a swappable repository layer.
- Next steps: Postgres, keyset/cursor pagination, caching (Redis), load balancing, an order-service microservice, events (e.g. `OrderStatusChanged`) on a message queue, observability.

---

## Assumptions

<!-- TODO: review and add your own -->

- One user role (manager), no authentication in the base scope.
- Due dates are calendar dates (no time), compared in UTC, and cannot be in the past when an order is created.
- Quantity is a whole number from 1 to 1,000,000.
- Orders cannot be deleted or edited apart from their status.

---

## How this supports SuDu AI's goal of automating 80% of routine operations

<!-- TODO: one paragraph for non-technical stakeholders -->

---

## AI Usage Log

See [AI_USAGE_LOG.md](AI_USAGE_LOG.md).
