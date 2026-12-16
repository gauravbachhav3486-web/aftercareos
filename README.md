# AftercareOS

**Manage Every Warranty. Simplify Every Service.**

AftercareOS is an open-source (MIT) B2B SaaS platform for after-sales service and warranty management. It gives manufacturers, distributors, dealers, service centres, technicians and customers one connected system for product registration, warranty entitlement, service requests, warranty claims, repairs, notifications and analytics.

Built with Django REST Framework, PostgreSQL and React + TypeScript + Tailwind CSS. Zero paid dependencies — runs locally and on Render's free tier.

## Features

- **Public website** — Home, Features, Solutions, Industries, Pricing, About, Documentation, Contact, Privacy, Terms
- **Public customer portal** (`/portal`) — check warranty by serial number, submit a service request, track a request
- **7 role-based portals** — Platform Super Admin, Organization Owner, Organization Admin, Service Manager, Dealer, Technician, Customer — each with its own dashboard, navigation and permissions
- **Multi-tenant organizations** — every record is organization-scoped on the backend; cross-tenant access returns 404
- **Products & serial registry** — categories, models, serial numbers, duplicate prevention per organization
- **Warranty engine** — policies with component-level rules; entitlement computed by backend logic
- **Customers** — profiles, contact details, service history
- **Service requests** — full lifecycle (New → Open → Assigned → In Progress → Waiting for Customer / Parts → Resolved → Closed / Cancelled) with timeline, attachments and assignment
- **Warranty claims** — eligibility check, human approval/rejection with reason, decision history
- **Dealers, service centres, technicians** — network management and scoped access
- **Repairs** — diagnosis, repair notes, parts used, replacement details, completion and customer confirmation
- **Notifications** — in-app notifications with read/unread state and per-user preferences (email via console backend; WhatsApp is a future integration)
- **Analytics & reports** — live database metrics, charts, date filters and CSV export
- **Super Admin panel** — organizations, subscription status, user accounts, audit logs, platform analytics
- **Subscription architecture** — Starter / Growth / Business plans, usage tracking, simulated invoices (no payment gateway)
- **Security** — JWT auth, password hashing, tenant isolation, role checks, upload size/type validation, audit logging, environment-based secrets

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Tailwind CSS, React Router, Recharts, Lucide Icons, Vite |
| Backend | Python 3.11+, Django 5, Django REST Framework, SimpleJWT, WhiteNoise, Gunicorn |
| Database | PostgreSQL |
| Architecture | Modular monolith, REST API, multi-tenant |

## Repository structure

```
aftercareos/
├── backend/            Django project (config/ + apps/)
│   ├── apps/           accounts, catalog, warranty, service, claims, network, notifications, billing, analytics, audit, publicapi
│   └── manage.py
├── frontend/           React + TypeScript + Tailwind app
├── docs/               API.md, ARCHITECTURE.md, DATABASE.md
├── render.yaml         Render blueprint (web service + PostgreSQL)
├── .env.example
├── LICENSE             MIT
├── CONTRIBUTING.md
└── SECURITY.md
```

## Installation (local)

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 14+

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # edit DB credentials if needed
createdb aftercareos
python manage.py migrate
python manage.py seed_demo    # optional: synthetic demo data
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run build                 # builds into frontend/dist, served by Django
```

Open http://localhost:8000 — Django serves the built frontend and the API on one port.

For frontend development with hot reload:

```bash
cd frontend
npm run dev                   # http://localhost:5173 (proxies /api to :8000)
```

## Environment variables

See `.env.example`. Key variables:

| Variable | Description |
|---|---|
| `DJANGO_SECRET_KEY` | Django secret key |
| `DJANGO_DEBUG` | `True` locally, `False` in production |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated hostnames |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT` | PostgreSQL connection |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed origins |

## Demo accounts

After `python manage.py seed_demo` (synthetic data only):

| Role | Email | Password |
|---|---|---|
| Organization Owner | owner@aquapure.example | Demo@12345 |
| Organization Admin | admin@aquapure.example | Demo@12345 |
| Service Manager | manager@aquapure.example | Demo@12345 |
| Dealer | dealer@aquapure.example | Demo@12345 |
| Technician | tech@aquapure.example | Demo@12345 |
| Customer | customer@example.com | Demo@12345 |
| Platform Super Admin | super@aftercareos.example | Demo@12345 |

## Testing

```bash
cd backend
python manage.py test
```

Covers authentication, tenant isolation, duplicate serials, warranty boundaries, request lifecycle, claim decisions, assignment, repair completion, upload validation, customer portal and public lookup.

## Deploy on Render

`render.yaml` defines a web service and a PostgreSQL database. Manual setup:

- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt && cd ../frontend && npm install && npm run build`
- **Start Command:** `python manage.py migrate && python manage.py collectstatic --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`
- **Env vars:** `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT`

WhiteNoise serves static files and `/media/` is served by Django in production. Run `python manage.py seed_demo` once from the Render shell if you want demo data.

## Documentation

- [docs/API.md](docs/API.md) — REST API reference
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — architecture overview
- [docs/DATABASE.md](docs/DATABASE.md) — data model

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security issues: see [SECURITY.md](SECURITY.md).

## License

MIT — see [LICENSE](LICENSE).

Engineered by [Gaurav Bachhav](https://github.com/gauravbachhav3486-web).
