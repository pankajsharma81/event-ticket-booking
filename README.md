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

## Running locally

Requirements: Node.js 20+, Docker (for PostgreSQL).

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

Seeded admin: `admin@example.com` / `Admin@123` (override with `ADMIN_EMAIL` and `ADMIN_PASSWORD`).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at http://localhost:5173 and proxies `/api` to the backend.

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
| Frontend | 5 files, 20 tests passing | 14% |

The backend was built test-first (see the red/green commits in the history). The frontend tests cover the formatting and query helpers, event and booking card rules, and route protection. Page-level and modal tests are the next planned addition.

Full reports: [`docs/test-report.txt`](docs/test-report.txt) (backend) and [`docs/frontend-test-report.txt`](docs/frontend-test-report.txt) (frontend).

## Screenshots

| Events | My bookings |
|--------|-------------|
| ![Events](docs/screenshots/events.png) | ![My bookings](docs/screenshots/my-bookings.png) |

| Admin | Mobile |
|-------|--------|
| ![Admin](docs/screenshots/admin.png) | ![Mobile](docs/screenshots/mobile.png) |

## My AI Usage

**Tools used:** FILL IN every tool you actually used (for example Claude Code, ChatGPT, Copilot).

**How I used them:**

- FILL IN what you used AI for on the backend, in your own words.
- Frontend: I used Claude Code to review the existing codebase, then built the remaining screens (My Bookings, responsive navbar, admin event management, add seats) step by step. I typed in and ran each step myself, and removed code comments to match my style.
- Frontend tests: I used Claude Code to set up Vitest and React Testing Library and to draft the component tests, then ran them and checked the coverage numbers.

**Reflection:** FILL IN honestly: what AI sped up, what you had to correct, and what you now understand better. One example from this project: the AI's first version of the data-loading pages failed the React lint rule about setting state inside an effect, which led to the shared `useApiList` hook.

Every AI-assisted commit carries a `Co-authored-by` trailer. Full chat history is in [`prompts/`](prompts/).

## Project structure

```
backend/   Express API, Prisma schema, migrations, seed, tests
frontend/  React SPA
docs/      Test reports and screenshots
prompts/   AI chat history
```