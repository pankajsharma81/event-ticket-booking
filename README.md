# TicketHub: Event Ticket Booking System

A full-stack event ticket booking app. Users register, browse and search upcoming events, book tickets and cancel bookings. Admins manage events and seats.

## Tech stack

| Layer    | Tools |
|----------|-------|
| Backend  | Node.js, TypeScript, Express 5, Prisma, PostgreSQL, JWT, Zod |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Testing  | Jest + Supertest (backend), Vitest + React Testing Library (frontend) |

## Features

- Register and log in with JWT authentication
- Role-based access: `ADMIN` and `USER`
- Event list, plus search by name, venue, category, date range and price range
- Book a chosen number of tickets; the Book button is disabled when sold out or started
- My Bookings page with Cancel for confirmed bookings on events that have not started
- Admin screens to add, edit and delete events and to add seats
- Responsive layout with a mobile menu

## Business rules enforced by the API

- Event codes are unique
- Ticket count is a whole number from 1 up to the seats available; invalid requests leave seats unchanged
- Past events cannot be booked
- A booking stores user, event, tickets, total price (price at booking time x tickets), time and status
- Only the booking owner can cancel, only before the event starts, and never twice; cancelling returns the seats
- Booking and cancelling run inside database transactions, so two simultaneous requests cannot take the same last seat

## Running locally

Requirements: Node.js 20.19+, Docker (for PostgreSQL).

### 1. Database

```bash
docker compose up -d
```

PostgreSQL listens on port 5433.

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npx prisma generate
npm run seed
npm run dev
```

The API runs at http://localhost:3000. Edit `JWT_SECRET` in `.env` (16+ characters).

Seeded admin: `admin@example.com` / `Admin@123` (override with `ADMIN_EMAIL` and `ADMIN_PASSWORD`). The seed also adds a few sample events.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at http://localhost:5173 and proxies `/api` to the backend.

### Integration tests

The backend integration tests use a separate database. Create it once and apply the migrations:

```bash
docker exec ticket-booking-db psql -U postgres -c "CREATE DATABASE ticket_booking_test"
cd backend
DATABASE_URL="postgresql://postgres:password@localhost:5433/ticket_booking_test?schema=public" npx prisma migrate deploy
```

## API overview

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/events | Authenticated |
| GET | /api/events/search | Authenticated |
| POST | /api/events | Admin |
| PUT | /api/events/:id | Admin |
| DELETE | /api/events/:id | Admin |
| POST | /api/events/:id/add-seats | Admin |
| POST | /api/events/:id/book | Authenticated |
| GET | /api/bookings/me | Authenticated |
| POST | /api/bookings/:id/cancel | Booking owner |

## Tests

```bash
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

| Suite | Result | Statement coverage |
|-------|--------|--------------------|
| Backend | 12 suites, 125 tests passing | 97.9% |
| Frontend | 2 files, 11 tests passing | 13.2% |

The backend was built test-first (see the red/green commits in the history). The frontend tests cover the event search query helper and route protection. Page-level and modal tests are the next planned addition.

Full reports: [`docs/test-report.txt`](docs/test-report.txt) (backend) and [`docs/frontend-test-report.txt`](docs/frontend-test-report.txt) (frontend).

## Screenshots

| Events | My bookings |
|--------|-------------|
| ![Events](docs/screenshots/events.png) | ![My bookings](docs/screenshots/my-bookings.png) |

| Admin | Mobile |
|-------|--------|
| ![Admin](docs/screenshots/admin.png) | ![Mobile](docs/screenshots/mobile.png) |

## My AI Usage

**Tools used:** Claude (claude.ai chat) for the backend and the frontend foundation, and Claude Code for the later frontend work.

**How I used them:**

- Backend: I shared the folder structure my team follows and used Claude to adapt it for this kata (flat modules for auth, events and bookings, and dropping parts a kata does not need). Then I followed a red/green cycle: Claude drafted the failing tests first, I committed them, then Claude drafted the implementation and I made the tests pass. This covered the Prisma schema, Zod validation, JWT auth middleware, the events search query builder and the transactional booking and cancellation logic.
- Frontend foundation: Claude generated the API client, auth context, protected routes, login and register pages, and the events dashboard with filters and the booking modal. I typed in and ran each step myself.
- Frontend later work: I used Claude Code to review the existing codebase, then built My Bookings, the responsive navbar, admin event management and add seats step by step. I typed in and ran each step myself, and removed code comments to match my style.
- Frontend tests: I used Claude Code to set up Vitest and React Testing Library and to draft the component tests, then ran them and checked the coverage numbers.
- Debugging: I used Claude to work through environment problems such as the TypeScript 6 deprecation error, the Prisma config and DATABASE_URL issue, and Docker socket permissions on my work laptop.

**Reflection:**

AI made the repetitive layers much faster: the repository, service, controller and route files for each module, and the long lists of test cases for validation and business rules. Writing the tests first also made me think about the rules (unique event code, no booking past events, cancelling only once) before writing any logic.

I still had to correct and verify a lot myself. The default TypeScript version that npm installed broke the tsconfig setup, `prisma init` generated a config that ignored my `.env` and pointed at the wrong database, and an early route file was missing an import, so I had to read the errors and fix each one rather than paste blindly. In the frontend, the first version of the data-loading pages failed the React lint rule about setting state inside an effect, which led to the shared `useApiList` hook.

The biggest thing I understand better now is concurrency in the booking flow. Checking the seats in the service and then updating them is not safe when two users book the last seat at the same time, so the seat decrement is a conditional update inside a transaction. I wrote an integration test that fires two requests together to prove it.

Every AI-assisted commit carries a `Co-authored-by` trailer. Full chat history is in [`prompts/`](prompts/).

## Project structure

```
backend/   Express API, Prisma schema, migrations, seed, tests
frontend/  React SPA
docs/      Test reports and screenshots
prompts/   AI chat history
```