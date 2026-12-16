# AftercareOS

**After-sales service & warranty management OS** — a multi-tenant B2B SaaS platform for manufacturers and distributors selling physical products.

> **Engineered by Gaurav Bachhav**

AftercareOS replaces spreadsheets, WhatsApp follow-ups and paper job cards with one platform: product registration → warranty entitlement → service requests → warranty claims → dealer & service-centre coordination → technician repair tracking → customer notifications → analytics.

**Status:** MVP. Billing is simulated (no real payment gateway). All demo data is synthetic.

---

## Why this project

After-sales is the last manual island in a manufacturer's business. GST digitised sales; warranty and service records still live in Excel and WhatsApp. Nobody can reliably answer: *Is this serial number under warranty? Who is fixing it? How long has it been open? Which dealer is underperforming?*

AftercareOS answers those questions with a serial-number-level data model, a configurable warranty engine, and separate experiences for every role in the service chain.

---

## Features

- **Multi-tenant organizations** with 7 roles: Super Admin, Organization Owner, Organization Admin, Service Manager, Dealer, Technician / Service Partner, Customer.
- **Tenant isolation + RBAC** — every query is scoped by organization; cross-tenant access returns 404.
- **12 modules:**
  1. Organization management
  2. Product catalogue, models & serial numbers (duplicate serial prevention)
  3. Configurable warranty policies with component rules + deterministic entitlement engine
  4. Customer management
  5. Service requests with a configurable status lifecycle and timeline
  6. Warranty claims with rule-based eligibility, approve/reject with reason, repair/replacement decision
  7. Dealer management
  8. Service-centre management
  9. Technician management
  10. Repair tracking with audit trail
  11. Notifications (email + in-app; WhatsApp adapter is a future phase)
  12. Analytics from real database queries — no fake data
- **Public customer portal** — serial lookup, warranty status, service request submission, request tracking.
- **Subscription & billing** — Starter ₹99/mo, Growth ₹199/mo, Business ₹399/mo, annual billing, plan limits, simulated invoices labelled "Demo invoice — no payment was taken".
- **Security** — password hashing, JWT auth, tenant isolation, RBAC, input validation, file upload validation, rate limiting, audit logs, `.env` configuration.

---

## Screenshots

| Customer portal | Dashboard |
|---|---|
| ![Customer portal](docs/screenshots/portal.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Service requests | Analytics |
|---|---|
| ![Service requests](docs/screenshots/requests.png) | ![Analytics](docs/screenshots/analytics.png) |

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS, React Router, Recharts (Vite) |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL |
| Architecture | Modular monolith |

---

## Architecture

```
frontend/  React + TS + Tailwind + React Router + Recharts
backend/
  config/            Django settings & URLs
  apps/
    accounts/        organizations, users, roles, invitations, auth
    catalog/         product categories, models, serial units
    warranty/        policies, component rules, entitlement engine
    service/         customers, service requests, timeline, attachments
    claims/          warranty claims, eligibility, decisions
    network/         dealers, service centres, technicians, assignments
    notifications/   in-app + email notifications
    billing/         plans, subscriptions, simulated invoices
    analytics/       real database aggregate queries
    audit/           append-only audit log
    publicapi/       public customer portal endpoints
```

**Design principles**
- Tenant isolation enforced at the ORM layer — never trust a client-supplied organization ID.
- Warranty entitlement is a pure, deterministic function — claims are decided by explicit rules, never by guesswork.
- Status transitions are a server-side state machine, not UI logic.
- Audit log is append-only and written in the same transaction as the state change.
- Billing and notification channels sit behind interfaces so Razorpay/Stripe and WhatsApp can be added later without touching business logic.

---

## Setup

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # edit DB credentials if needed
createdb aftercareos
python manage.py migrate
python manage.py seed_demo    # synthetic demo data
python manage.py runserver    # http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

### Demo logins (after `seed_demo`)

| Role | Email | Password |
|---|---|---|
| Organization Owner | owner@aquapure.example | Demo@12345 |
| Organization Admin | admin@aquapure.example | Demo@12345 |
| Service Manager | manager@aquapure.example | Demo@12345 |
| Dealer | dealer@aquapure.example | Demo@12345 |
| Technician | tech@aquapure.example | Demo@12345 |
| Customer | customer@example.com | Demo@12345 |
| Super Admin | super@aftercareos.example | Demo@12345 |

Public customer portal: `http://localhost:5173/portal` (try serial `AP-2026-0001`).

---

## Tests

```bash
cd backend && python manage.py test
cd frontend && npm run build
```

---

## Deploy on Render

1. Create a **PostgreSQL** service on Render and copy its internal host, database, user and password.
2. Create a **Web Service** from this repo with:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt && cd ../frontend && npm install && npm run build`
   - **Start Command:** `python manage.py migrate && python manage.py collectstatic --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`
3. Set environment variables: `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS=<your-service>.onrender.com`, `CORS_ALLOWED_ORIGINS=https://<your-service>.onrender.com`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT=5432`.
4. Optional: run `python manage.py seed_demo` once from the Render shell to load synthetic demo data.

`render.yaml` in the repo root describes the same service. Static files are served by WhiteNoise; uploaded media is served from `/media/` by Django.

---

## License

MIT — see [LICENSE](LICENSE).

---

**Engineered by Gaurav Bachhav**
