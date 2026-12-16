# AftercareOS API Reference

Base URL: `/api/`. Authentication: JWT Bearer token (`POST /api/auth/login/` with `username` = email, `password`).

## Auth & accounts
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register-org/` | Create organization + owner account |
| POST | `/auth/login/` | Obtain access/refresh tokens |
| POST | `/auth/refresh/` | Refresh access token |
| GET | `/auth/me/` | Current user |
| PATCH | `/auth/profile/` | Update own profile |
| POST | `/auth/change-password/` | Change password |
| POST | `/auth/password-reset/` | Request password reset token |
| GET/PATCH | `/auth/organizations/current/` | Current organization |
| CRUD | `/auth/users/` | Organization users (admin) |
| POST | `/auth/users/{id}/toggle_active/` | Activate/deactivate user |
| CRUD | `/auth/invitations/` | Invitations (admin) |
| POST | `/auth/invitations/{token}/accept/` | Accept invitation |
| CRUD | `/auth/platform-organizations/` | Super admin: organizations |
| POST | `/auth/platform-organizations/{id}/set_subscription_status/` | Super admin: set status |
| GET | `/auth/platform-users/` | Super admin: user accounts |
| POST | `/auth/platform-users/{id}/toggle_active/` | Super admin: toggle account |

## Catalog
`/product-categories/`, `/product-models/`, `/product-units/` — CRUD, organization-scoped. Duplicate serial numbers are rejected.

## Warranty
`/warranty-policies/`, `/registrations/` — CRUD. `GET /registrations/{id}/entitlement/` returns computed status and component coverage.

## Customers & service
`/customers/` — CRUD. `/service-requests/` — CRUD; `POST /service-requests/{id}/transition/` with `{to_status, note}` enforces the lifecycle and role rules. `/attachments/` — multipart upload (JPEG/PNG/WebP/PDF, max 5 MB).

## Claims
`/claims/` — CRUD. `GET /claims/{id}/eligibility/` — warranty eligibility. `POST /claims/{id}/decide/` with `{decision: approved|rejected, reason}` — staff only; rejection requires a reason.

## Network & repairs
`/dealers/`, `/service-centres/`, `/technicians/`, `/assignments/`, `/repair-notes/`, `/repairs/` — CRUD. `POST /repairs/{id}/update_status/` with `{status, diagnosis, repair_notes, replacement_details}`. `POST /repairs/{id}/confirm/` — customer confirmation.

## Notifications
`/notifications/`, `POST /notifications/{id}/read/`, `POST /notifications/read_all/`, `GET /notifications/unread_count/`, `GET/PATCH /notifications/preferences/`.

## Billing
`/plans/`, `/subscription/`, `POST /subscription/change_plan/`, `GET /subscription/usage/`, `/invoices/`, `POST /invoices/{id}/simulate_payment/`. All billing is simulated.

## Analytics & audit
`GET /analytics/overview/` (org staff; super admin gets platform overview), `GET /analytics/export/?type=requests|claims|warranties|repairs&start=&end=` (CSV), `GET /audit-logs/`.

## Public API (no auth)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/public/lookup/{serial}/` | Warranty lookup by serial |
| POST | `/public/service-requests/` | Submit a service request |
| GET | `/public/service-requests/{ref}/` | Track a request |
| GET | `/public/portal/products/` | Customer's registered products |
| POST | `/public/portal/register-product/` | Register a serial number |
| GET | `/public/portal/requests/` | Customer's requests |
