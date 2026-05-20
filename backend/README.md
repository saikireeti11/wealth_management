# Unified Wealth Intelligence Platform Backend

Simple Node.js + TypeScript + Express backend using Supabase PostgreSQL through `pg`.

Base API URL:

```text
http://localhost:5000/api
```

## Project Structure

- `src/main-server` - main API server for auth, portfolio, investors, real estate, audit logs, and insights.
- `src/equity-service` - mock equity service protected with internal JWT auth.
- `src/mf-service` - mock mutual fund service protected with API key + HMAC auth.
- `src/routes` - API URLs.
- `src/controllers` - request/response logic.
- `src/models` - SQL queries and database functions.
- `src/middleware` - token auth, role checks, request IDs, and errors.
- `src/config/db.ts` - Supabase/PostgreSQL pool and transaction helper.
- `src/sql` - optional SQL reference files. The server does not run these automatically.

## Run

```bash
npm install
copy .env.example .env
npm run dev
```

The database is not created, seeded, or changed on startup. The main server only checks that PostgreSQL is reachable.

Seeded users use password `Password@123`:

- `admin@uwip.local`
- `rm@uwip.local`
- `ops@uwip.local`
- `compliance@uwip.local`

## APIs

The backend now includes the full documented API surface:

- Auth, users, roles, permissions
- Investors and investor mappings
- Properties, valuations, rentals, expenses
- Dashboard summaries and aggregation
- Operations, service health, audit logs
- Equity and mutual fund integration helpers
- Cache, admin, notifications, search, export

Redis/cache and retry queue endpoints are demo-safe operational endpoints unless a real Redis/queue service is added.

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/portfolio/:investorId`
- `POST /api/investors/map`
- `GET /api/real-estate/properties`
- `POST /api/real-estate/properties`
- `GET /api/real-estate/properties/:id`
- `PATCH /api/real-estate/properties/:id`
- `DELETE /api/real-estate/properties/:id`
- `GET /api/real-estate/properties/:id/valuations`
- `POST /api/real-estate/properties/:id/valuations`
- `GET /api/real-estate/properties/:id/rentals`
- `POST /api/real-estate/properties/:id/rentals`
- `GET /api/audit-logs`
- `GET /api/insights/sip-failures`
- `GET /api/insights/inactive-investors`
