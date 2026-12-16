# Security Policy

## Supported versions

| Version | Supported |
|---------|-----------|
| `main`  | Yes       |

## Reporting a vulnerability

Please do **not** open a public GitHub issue for security problems. Report them privately to the maintainer (Gaurav Bachhav) via GitHub's "Report a vulnerability" (Security → Advisories) on this repository, or by direct message. Include:

- a description of the issue and its impact,
- steps to reproduce,
- affected endpoints or files,
- any suggested fix.

You can expect an acknowledgement within a few days. Please allow time for a fix before public disclosure.

## Security model

- **Authentication** — JWT access/refresh tokens (SimpleJWT), passwords hashed with Django's PBKDF2 hasher. No plaintext credentials are stored.
- **Authorization** — role-based permissions enforced on the backend for every endpoint (Platform Super Admin, Organization Owner, Organization Admin, Service Manager, Dealer, Technician, Customer).
- **Multi-tenancy** — every organization-owned record carries an `organization` foreign key. Querysets are filtered by the caller's organization on the server; cross-tenant access returns 404. Frontend filtering is never trusted.
- **Secrets** — all secrets come from environment variables (`DJANGO_SECRET_KEY`, `POSTGRES_*`). `.env` files are git-ignored; only `.env.example` is committed.
- **Uploads** — attachments are validated for size (max 5 MB) and type (JPEG, PNG, WebP, PDF).
- **Audit logging** — sensitive actions (claim decisions, status changes, account activation) are written to `AuditLog`.
- **Transport** — deploy behind HTTPS (Render provides TLS). Set `DJANGO_DEBUG=False` and a strong `DJANGO_SECRET_KEY` in production.

## Out of scope

- Demo accounts and synthetic seed data are for evaluation only; change or remove them before any real deployment.
- Payment processing is simulated; no card data is collected or stored.
