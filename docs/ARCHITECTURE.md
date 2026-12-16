# Architecture

AftercareOS is a modular monolith: a Django REST Framework backend serving a React single-page application, backed by PostgreSQL.

## Backend apps
- `accounts` — users, organizations, invitations, JWT auth, platform admin
- `catalog` — categories, models, serial-number units
- `warranty` — policies, rules, registrations, entitlement computation
- `service` — customers, service requests, events, attachments
- `claims` — warranty claims and decision history
- `network` — dealers, service centres, technicians, assignments, repairs
- `notifications` — in-app notifications and preferences
- `billing` — plans, subscriptions, simulated invoices
- `analytics` — live metrics and CSV export
- `audit` — audit log
- `publicapi` — unauthenticated lookup/request endpoints and customer portal APIs

## Multi-tenancy
Every organization-owned model has an `organization` foreign key. ViewSets filter querysets by `request.user.organization_id`; cross-tenant object access returns 404. Role checks are enforced in permission classes and per-action logic.

## Frontend
React + TypeScript + Tailwind, built with Vite into `frontend/dist`, served by Django (`config/spa.py`) with a fallback to `index.html` for client-side routes. Role-specific navigation is defined in `src/components/Shell.tsx`; each role has its own dashboard in `src/pages/Dashboard.tsx`.

## Security
JWT authentication, password hashing, role-based permissions, tenant-scoped queries, upload type/size validation, audit logging, environment-based secrets, CSRF/XSS/SQL-injection protections from Django defaults.
