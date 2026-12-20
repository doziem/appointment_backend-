# Project Guide

## Overview

Appointment Booking is a REST API for customer-provider appointment scheduling. Customers can find providers and book available time slots; providers can manage their profile, services, availability, and appointment statuses.

This repository contains the Express backend and PostgreSQL database setup. It does not contain a frontend application.

## Tech Stack

- **Runtime:** Node.js 24
- **API:** Express 5
- **Database:** PostgreSQL 16
- **Validation:** Zod
- **Authentication:** JWT bearer tokens
- **Password hashing:** bcryptjs
- **Deployment:** Docker and Render

## Architecture

The source is organized in a layered structure:

- `src/routes` — HTTP routes
- `src/controller` — request and response handling
- `src/service` — business rules
- `src/repo` — SQL queries
- `src/middleware` — authentication, validation, and errors
- `src/schemas` — Zod request schemas
- `src/db/schema.sql` — PostgreSQL schema and constraints

## Core Roles

### Customer

- Registers and logs in
- Searches providers
- Views provider services and availability
- Books an available slot
- Lists and cancels upcoming appointments

### Provider

- Registers and logs in
- Updates business profile details
- Creates, updates, and manages services
- Defines weekly availability
- Confirms, declines, cancels, or completes appointments

## Main Data

`users` hold accounts and roles. `provider_profiles` contain provider business details. `services` belong to providers, while `availability` defines recurring weekday working windows. `appointments` store bookings, snapshots of service price and duration, status, and cancellation information.

The database prevents overlapping provider or customer appointments and overlapping provider availability windows. Service deletion is soft behavior: a service with appointments is deactivated instead of removed.

## Local Setup

Requirements:

- Node.js
- PostgreSQL, or Docker with Docker Compose

Install dependencies:

```powershell
npm ci
```

Create `.env`:

```dotenv
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://appointment_app:appointmentApp1234@localhost:5432/appointment_db
JWT_SECRET=replace-with-at-least-16-random-characters
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:3000
APP_TIMEZONE=Africa/Lagos
SLOT_STEP_MINUTES=30
MAX_ADVANCE_DAYS=90
AUTH_RATE_LIMIT=30
```

Start PostgreSQL with Docker Compose:

```powershell
docker compose up postgres -d
```

Run migrations and the API:

```powershell
npm run db:migrate
npm run dev
```

The API default is `http://localhost:4000`. The Docker Compose API service uses port `5000`.

`GET /health` confirms database connectivity.

## Running Tests

```powershell
npm test
```

Tests use Node's built-in test runner.

## API Reference

Base path: `/api/v1`

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a customer or provider |
| `POST` | `/auth/login` | Public | Log in and receive a JWT |

Registration:

- Customer: `name`, `email`, `password`, `role: "customer"`, optional `phone`
- Provider: `name`, `email`, `password`, `role: "provider"`, `business_name`, `category`

Use the returned token as `Authorization: Bearer <token>`.

### Providers

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/provider?q=&category=&page=&limit=` | Public | Search providers |
| `GET` | `/provider/:id` | Public | Provider details, active services, and availability |
| `GET` | `/provider/:id/slots?service_id=&date=` | Public | Available slots |
| `GET` | `/provider/me` | Provider | Current provider profile |
| `PUT` | `/provider/me` | Provider | Update provider profile |

The provider `:id` is the provider profile ID, not the user ID.

### Services

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/services` | Provider | Create a service |
| `GET` | `/services` | Public | List services |
| `GET` | `/services/:id` | Public | Get a service |
| `PUT` | `/services/:id` | Provider | Update a service |
| `DELETE` | `/services/:id` | Provider | Deactivate or delete a service |

Create/update a service with `name`, optional `description`, `duration_minutes` (5-600), `price`, and optional `is_active`.

### Availability

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/availability` | Public | List availability |
| `GET` | `/availability/:id` | Public | Get an availability window |
| `POST` | `/availability` | Provider | Create an availability window |
| `PUT` | `/availability/:id` | Provider | Update an availability window |
| `DELETE` | `/availability/:id` | Provider | Delete an availability window |

Availability fields use `day_of_week` (`0` Sunday through `6` Saturday), `start_time`, and `end_time` in `HH:MM` 24-hour format.

### Appointments

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/appointment` | Customer | Create an appointment |
| `GET` | `/appointment` | Customer or provider | List accessible appointments |
| `GET` | `/appointment/:id` | Customer or provider | Get an appointment |
| `PATCH` | `/appointment/:id/status` | Customer or provider | Change status |

Create an appointment with `service_id`, `date`, `time`, and optional `notes`. Status changes use an `action` of `confirm`, `decline`, `cancel`, or `complete`, with optional `reason`.

List appointments with optional `when=upcoming|history` and `status=pending|confirmed|declined|cancelled|completed`.

## Frontend Integration

The frontend should use `CORS_ORIGIN` as the API's allowed browser origin and set the API base URL explicitly, for example:

```text
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
VITE_API_URL=http://localhost:4000/api/v1
REACT_APP_API_URL=http://localhost:4000/api/v1
```

Store the JWT securely in frontend state or storage and send it on protected requests:

```javascript
fetch(`${API_URL}/provider/me`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

### Suggested frontend screens

1. Register/login, with separate provider and customer registration fields
2. Provider search and filters
3. Provider detail page with services and availability
4. Booking page that fetches a date-specific slot list before booking
5. Customer appointment list with upcoming/history filters and cancellation
6. Provider dashboard for profile, services, weekly availability, and appointment actions

Handle API errors with the JSON shape `{ "error": "message" }`; validation failures may also include `details`.

## Configuration

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | JWT signing secret, minimum 16 characters |
| `CORS_ORIGIN` | Yes | Exact frontend origin |
| `PORT` | No | API port; default `4000` |
| `JWT_EXPIRES_IN` | No | JWT lifetime; default `1d` |
| `APP_TIMEZONE` | No | IANA timezone; default `Africa/Lagos` |
| `SLOT_STEP_MINUTES` | No | Slot interval; default `30`, range `5-240` |
| `MAX_ADVANCE_DAYS` | No | Booking horizon; default `90` |
| `AUTH_RATE_LIMIT` | No | Auth attempts per 15-minute window; default `30` |
| `DB_SSL` | No | Enable PostgreSQL SSL when set to `true` |

Do not commit `.env` or real credentials.

## Deployment

### Docker Compose

```powershell
docker compose up --build
```

Set `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN` in the shell or `.env` if needed.

### Render

`render.yaml` defines a free Node web service and expects external PostgreSQL configuration through `DATABASE_URL`. Set `CORS_ORIGIN` to the exact deployed frontend origin. The service migrates the database and checks `/health` on startup.
