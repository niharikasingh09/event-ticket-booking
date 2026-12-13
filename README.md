# Ticketside: Event Ticket Booking System

A full-stack app for browsing events, searching and filtering them, and booking tickets. Admins manage the catalogue. Built test-first for the Incubyte TDD kata.

| | |
|---|---|
| **Backend** | Node.js 22, TypeScript, Express 5, SQLite (`better-sqlite3`), JWT auth, `zod` validation |
| **Frontend** | React 19, Vite, TypeScript, Tailwind CSS 4, React Router |
| **Tests** | Jest + Supertest (backend), Vitest + Testing Library (frontend) |
| **CI/CD** | GitHub Actions, Dockerfiles, docker-compose |

![Home page](docs/screenshots/00-home.png)

## Contents

1. [Features](#features)
2. [Screenshots](#screenshots)
3. [Run it locally](#run-it-locally)
4. [API reference](#api-reference)
5. [Business rules and design decisions](#business-rules-and-design-decisions)
6. [Architecture](#architecture)
7. [Testing and the TDD workflow](#testing-and-the-tdd-workflow)
8. [CI/CD and deployment](#cicd-and-deployment)
9. [My AI Usage](#my-ai-usage)

## Features

- Register and sign in; sessions use JWT bearer tokens.
- A website-style home page: search banner, city shortcuts, "Coming up soon", "This weekend" and "Selling fast" shelves, category tiles and a how-it-works section. Visitors see the introduction; signed-in users also see live shelves.
- Browse upcoming events, soonest first, drawn as ticket stubs, with a dedicated page for each event (`/events/:id`).
- Navigation with a city picker and category links, a multi-column footer, About / Help / Contact / Terms / Privacy pages, a 404 page and a back-to-top button.
- Search by name, venue, category, date range and price range (combinable).
- Choose how many tickets to book. The **Book** button is disabled for sold-out and already-started events.
- **My bookings**: upcoming vs cancelled/past, with a **Cancel** button only where cancelling is still allowed.
- Admin console: add, edit and delete events, and add seats.
- Responsive layout, keyboard-visible focus, form labels, `aria-live` status messages, reduced-motion support.

## Screenshots

| Home (visitor) | Home (signed in) | Event page |
|---|---|---|
| ![Home](docs/screenshots/00-home.png) | ![Signed in](docs/screenshots/00b-home-signed-in.png) | ![Event](docs/screenshots/05-event-page.png) |

| Sign in | Filter by city | Book tickets |
|---|---|---|
| ![Sign in](docs/screenshots/01-login.png) | ![City filter](docs/screenshots/03-city-filter.png) | ![Booking dialog](docs/screenshots/04-book-dialog.png) |

| My bookings | After cancelling | Mobile |
|---|---|---|
| ![My bookings](docs/screenshots/06-my-bookings.png) | ![Cancelled](docs/screenshots/08-cancelled.png) | ![Mobile](docs/screenshots/09-mobile-events.png) |

| Admin: events | Admin: add event |
|---|---|
| ![Admin](docs/screenshots/10-admin.png) | ![Admin form](docs/screenshots/11-admin-form.png) |

## Run it locally

Requires **Node.js 20 or newer** (developed on 22) and npm. No database server is needed: SQLite is stored in a file.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # optional: defaults work for development
npm run seed                # creates an admin, a demo customer and 15 Indian sample events (₹, IST)
npm run seed:fresh          # optional: wipes the database file and reseeds from scratch
npm run dev                 # http://localhost:4000
```

Seeded accounts:

Event cards use coloured poster artwork by default. To use photographs, drop images named after a category (`concert.jpg`, `comedy.jpg`, ...) and `hero.jpg` into `frontend/src/assets/photos/`; see the README in that folder. They are picked up automatically.

Demo data is a fictional Indian catalogue: real venues in Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Pune and Jaipur, prices in rupees, start times in IST. The seeded customer is Aarav Mehta and the admin is Priya Nair.

The database is a SQLite file at `backend/data/tickets.db` (tables `users`, `events`, `bookings`). Inspect it with `sqlite3 backend/data/tickets.db "select code, title, seats_available from events;"`.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin123!` |
| Customer | `demo@example.com` | `Password123` |

Self-registration always creates a regular customer. Admins are created by the seed script (`ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

In development Vite proxies `/api` to `localhost:4000`, so no CORS setup is needed. For a separately hosted API set `VITE_API_URL` (see `frontend/.env.example`) and `CORS_ORIGIN` on the API.

### Or with Docker

```bash
JWT_SECRET=$(openssl rand -hex 32) docker compose up --build
docker compose exec api node dist/seed/cli.js     # optional demo data
# open http://localhost:8080
```

### Useful scripts

| Where | Command | Purpose |
|---|---|---|
| `backend` | `npm test` / `npm run test:coverage` | run the Jest suite (optionally with coverage) |
| `backend` | `npm run typecheck` / `npm run build` | type-check / compile to `dist/` |
| `frontend` | `npm test` / `npm run test:coverage` | run the Vitest suite (optionally with coverage) |
| `frontend` | `npm run build` | type-check and produce a production bundle |

## API reference

All endpoints are under `/api`. Everything except register, login and `health` requires `Authorization: Bearer <token>`. Errors always look like `{ "error": { "code", "message", "details?" } }`.

| Method & path | Access | Description |
|---|---|---|
| `POST /auth/register` | public | `{ name, email, password }` → `201 { token, user }` |
| `POST /auth/login` | public | `{ email, password }` → `200 { token, user }` |
| `GET /auth/me` | user | Current user (used to restore a session) |
| `GET /events` | user | Upcoming events, soonest first |
| `GET /events/:id` | user | One event (404 `EVENT_NOT_FOUND` if it does not exist) |
| `GET /events/search` | user | Query: `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice` |
| `POST /events` | admin | `{ code, name, venue, category, startsAt, price, seatsAvailable }` → `201` |
| `PUT /events/:id` | admin | Partial update of the same fields |
| `DELETE /events/:id` | admin | `204`; `409` while confirmed bookings exist |
| `POST /events/:id/add-seats` | admin | `{ seats }` → updated event |
| `POST /events/:id/book` | user | `{ tickets }` → `201` booking |
| `GET /bookings/me` | user | The caller's bookings, newest first |
| `POST /bookings/:id/cancel` | owner | Cancels and returns the tickets to the event |
| `GET /health` | public | `{ status: "ok" }` |

Status codes: `400` invalid input, `401` missing/invalid token, `403` wrong role or not the booking's owner, `404` not found, `409` rule conflict (duplicate code, sold out, event started, already cancelled).

## Business rules and design decisions

| Rule from the brief | How it is enforced |
|---|---|
| Unique event code | Pre-check in `EventService` (case-insensitive) plus a `UNIQUE … COLLATE NOCASE` constraint as a safety net. Updating an event to keep its own code is allowed. → `409 EVENT_CODE_TAKEN` |
| Ticket count is a whole number ≥ 1 and ≤ seats available | `BookingService` rejects non-integers, `0`, negatives and strings with `400 INVALID_TICKET_COUNT`; too many tickets gives `409 INSUFFICIENT_SEATS`. Seats are untouched on any failure. |
| No past events | Booking an event whose start time is at or before "now" gives `409 EVENT_STARTED`. "Now" comes from an injected `Clock`, so the boundary is tested to the millisecond. |
| Booking record | Stores user, event, tickets, **total = price at booking time × tickets**, booking time, status. Later price edits never change what was paid. |
| Cancellation | Only the owner (even admins get `403`), only before the event starts, never twice. Cancelling restores the seats once. |

Decisions where the brief was silent:

- **Atomic seats.** Each booking/cancellation runs in one SQLite transaction. Seats are taken with `UPDATE … WHERE seats_available >= ?`, so check-and-decrement is a single statement and seats can never go negative. A test proves the transaction rolls back if the booking row can't be saved.
- **Money in cents.** Prices are integer cents in the database, avoiding `19.99 × 3` floating-point drift. The API exposes decimals.
- **Deleting an event** is refused (`409 EVENT_HAS_BOOKINGS`) while confirmed bookings exist, so nobody is left holding tickets for an event that vanished. Once all bookings are cancelled it can be deleted.
- **Admins** are never created through the API, so nobody can self-promote. The role is read from the database on every request, so a demotion takes effect immediately.
- **Login errors** are identical for "unknown email" and "wrong password" to avoid revealing which emails are registered.
- **Search** covers upcoming events only. `%` and `_` in search text are matched literally. A bare date such as `2030-05-20` means that whole UTC day.
- **Past events can be created** by an admin (for backfilling); they are simply never listed or bookable.

## Architecture

```
backend/src
├── app.ts                composition root: wires dependencies, returns the Express app
├── server.ts / seed/     process entry points
├── config.ts, clock.ts   environment config; injectable clock
├── routes/               HTTP only: parse, call a service, shape the response
├── services/             business rules (AuthService, EventService, BookingService)
├── repositories/         SQL behind interfaces (User / Event / Booking)
├── db/                   schema + opener, Transactor (unit of work)
├── middleware/           authenticate, requireAdmin, error handler
├── validation/           zod schemas
└── domain/               plain types and money helpers

frontend/src
├── api/                  fetch client (token, errors, 401 handling) + typed endpoint wrappers
├── auth/                 AuthContext, token storage
├── lib/                  pure logic: availability rules, formatting, debounce
├── components/           TicketCard, BookDialog, BookingCard, dialogs, filters, nav
└── pages/                Home, Events, EventDetail, Login, Register, MyBookings, Admin, Info, NotFound
```

SOLID in practice: routes → services → repository **interfaces** (dependency inversion; tests swap in a failing repository to prove rollback); each service has one reason to change; `Clock`, `PasswordHasher` and `TokenService` are injected abstractions.

## Testing and the TDD workflow

- **141 backend tests** (≈99% statement coverage) and **141 frontend tests** (≈93%). The full output is in [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md).
- Backend tests use an in-memory SQLite database and a controllable clock. The application itself always uses a database file.
- `git log` shows the cycle per feature: `test(...) (RED)` → `feat(...) (GREEN)` → `refactor(...)`. Every RED commit was run and fails for the intended reason (a missing module or behaviour), then the following commit makes it pass.

```bash
git log --oneline          # look for the RED / GREEN / refactor pairs
```

## CI/CD and deployment

- `.github/workflows/ci.yml`: on every push/PR runs type-check, tests with coverage and a production build for both apps, then builds both Docker images.
- `backend/Dockerfile` (multi-stage, runs as non-root, DB on a `/data` volume), `frontend/Dockerfile` (static build served by nginx, `/api` proxied to the API) and `docker-compose.yml`.
- Deploying: any host that runs a Node container with a persistent volume works for the API (set `JWT_SECRET`, `CORS_ORIGIN`, `DATABASE_PATH`); the frontend can go to Vercel/Netlify with `VITE_API_URL` pointing at the API. No live deployment is linked yet.

## My AI Usage

**Tools used:** Claude (Anthropic), working as an agentic coding assistant with shell access to build, run and test the project end to end. Claude's own chat history is included in the `prompts/` folder.

**How I used it:**

- Planning the architecture, API shapes and business-rule decisions listed above.
- Writing the test suites first (RED), then the implementation (GREEN), then small refactors. Each AI-assisted commit carries a `Co-authored-by: Claude <noreply@anthropic.com>` trailer.
- Generating the React components and the visual design (ticket-stub cards, palette, typography).
- Running the app in a headless browser to take the screenshots above and check for console errors.
- Writing the CI workflow, Dockerfiles and this README.

**Things the AI got wrong and had to be corrected during the work:** the first install pulled TypeScript 7, which ts-jest cannot use, so the first "RED" commit failed for the wrong reason; it was redone after pinning TypeScript 5. A no-op `expect(...)` line slipped into one test and was removed. A refactor to per-route auth briefly broke type inference for Express handlers. Screenshots revealed a wrapping label and a wrongly capitalised dropdown, which were fixed.

**Reflection:** _[Replace this paragraph with your own account: what you reviewed or changed by hand, what you would do differently, and how AI affected your pace and understanding. Be ready to walk through any file in the interview.]_

## Limitations and next steps

- The admin table lists upcoming events only (the brief's list endpoint). An "all events" admin view would need one more endpoint.
- No refresh tokens or rate limiting; tokens expire after 2 hours (configurable).
- A booking is a single event with a ticket count; there is no seat map or payment step.
