# TeamFlow

TeamFlow is an OAuth-based project and timesheet management platform for small software teams.

## Problem

Small teams often track project delivery, task status, time logs, and workload reports in separate tools. This creates poor visibility for managers and extra manual reporting for team members.

## Solution

TeamFlow gives managers and team members one dashboard for project tracking, weekly timesheets, workload visibility, and delivery reports.

## Core Features

- OAuth-only demo login flow
- Manager and team-member role switching
- Dashboard metrics for logged hours, billable hours, overdue tasks, and active projects
- Weekly timesheet grid with editable hours
- Task status tracking
- Team workload utilization
- Project progress and budget reporting

## Tech Stack

- Next.js
- React
- TypeScript
- Next.js API routes
- Server-side data store
- Lucide icons
- Vercel-ready frontend architecture

## Full-Stack API Surface

- `POST /api/auth/demo-login`
- `GET /api/dashboard`
- `PATCH /api/tasks/:id`
- `GET /api/timesheets`
- `POST /api/timesheets`
- `PATCH /api/timesheets/:id`
- `PATCH /api/settings`

The current demo uses an in-memory server-side store in `app/api/_lib/store.ts`. A PostgreSQL-ready schema is available in `docs/schema.sql`.

## Production Auth Plan

The local demo uses a simulated Google OAuth flow so the project can run without credentials. In production, the same flow would connect to Google OAuth using NextAuth/Auth.js or a backend OAuth callback.

Production flow:

1. User clicks Continue with Google.
2. Google returns a verified profile to the callback endpoint.
3. Backend creates or fetches the user.
4. App stores a secure session.
5. Role-based navigation controls manager and member access.

## Data Model

The production schema covers:

- users
- projects
- tasks
- time entries

The UI calls API routes for dashboard hydration, task status changes, timesheet row creation, timesheet edits, and workspace settings updates.

## Run Locally

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.
