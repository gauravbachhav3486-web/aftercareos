# Database

PostgreSQL. Migrations live in `backend/apps/*/migrations/`.

## Core entities
- **User** — email login, role, organization, active flag
- **Organization** — name, industry, contact, subscription status
- **Invitation** — email, role, one-time token
- **ProductCategory / ProductModel / ProductUnit** — catalogue and serial registry (unique serial per organization)
- **WarrantyPolicy / WarrantyRule / Registration** — policy, component rules, product registration
- **Customer** — contact details, optional linked user
- **Dealer / ServiceCentre / Technician** — service network
- **ServiceRequest / RequestEvent / Attachment** — request lifecycle and timeline
- **Assignment** — request → technician / service centre
- **Claim / ClaimEvent** — claim decision and history
- **Repair / RepairPart / RepairNote** — repair workflow
- **Notification / NotificationPreference** — in-app notifications
- **Plan / Subscription / Invoice** — simulated billing
- **AuditLog** — sensitive action log

All organization-owned tables carry an `organization_id` foreign key and timestamps.
