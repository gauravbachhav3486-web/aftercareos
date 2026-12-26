import { EXTRA_ARTICLES } from "./content_extra";
export type Role = "super_admin" | "org_owner" | "org_admin" | "service_manager" | "dealer" | "technician" | "customer" | "finance_manager" | "auditor";

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Platform Super Admin",
  org_owner: "Organization Owner",
  org_admin: "Organization Admin",
  service_manager: "Service Manager",
  dealer: "Dealer",
  technician: "Technician",
  customer: "Customer",
  finance_manager: "Finance Manager",
  auditor: "Auditor",
};

export const CATEGORIES = [
  { id: "overview", label: "Overview" },
  { id: "getting_started", label: "Getting Started" },
  { id: "dashboards", label: "Dashboard Guide" },
  { id: "features", label: "Feature Documentation" },
  { id: "roles", label: "Role-Based Guides" },
  { id: "workflows", label: "Complete Workflow" },
  { id: "faq", label: "Frequently Asked Questions" },
  { id: "troubleshooting", label: "Troubleshooting" },
  { id: "support", label: "Contact / Support" },
  { id: "payments", label: "Payments & Audit" },
  { id: "reports", label: "Reports & Analytics" },
  { id: "settings_security", label: "Settings & Security" },
  { id: "account", label: "Account Management" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export interface DocArticle {
  slug: string;
  title: string;
  category: CategoryId;
  summary: string;
  roles: Role[];
  body: string;
  order: number;
}

const ALL: Role[] = [];

const BASE_ARTICLES: DocArticle[] = [
  {
    slug: "what-is-aftercareos",
    title: "What is AftercareOS?",
    category: "overview",
    summary: "A B2B after-sales service and warranty management platform for manufacturers, distributors and service teams.",
    roles: ALL,
    order: 1,
    body: `## What AftercareOS is
AftercareOS is a multi-tenant SaaS platform that centralises the complete after-sales lifecycle of a product: from the moment a serial number is registered, through warranty coverage, customer service requests, warranty claims, technician assignment and repair tracking, to final resolution.

## Why it exists
After-sales operations in small and medium manufacturers are usually spread across spreadsheets, paper warranty cards, phone calls and chat messages. That makes it hard to answer basic questions: Is this serial still under warranty? Who is handling this complaint? How long did the repair take? AftercareOS replaces those disconnected records with one database-backed system.

## Problems it solves
- **Warranty records** — every serial number is registered against a product model and a warranty policy, and eligibility is calculated by the backend, not by hand.
- **Service requests** — customers and staff raise requests with a reference number, status history and attachments.
- **Warranty claims** — claims are reviewed and approved or rejected by authorised staff, with the decision, reason and reviewer recorded.
- **Field work** — requests are assigned to technicians and service centres, and repairs are tracked with diagnosis, notes and parts.
- **Visibility** — dashboards and analytics show live counts, resolution time, technician workload and dealer performance.
- **Multi-tenancy** — each business (organization) has its own users, products, customers and records, isolated from other organizations.

## Who can use it
- Manufacturers and distributors of solar equipment, water purifiers, industrial pumps, agricultural machinery, commercial equipment and electronics.
- Service managers coordinating technicians and service centres.
- Dealers who follow their customers' requests and claims.
- Technicians who work on assigned jobs.
- Customers who check warranty status, raise requests and track repairs.

## Major capabilities (all implemented)
- Public website and customer portal (warranty lookup, request submission, request tracking).
- Organization registration, JWT authentication, team invitations and role-based access.
- Product catalogue: categories, models and serial-number registry.
- Warranty policies with rules, warranty registration and backend eligibility calculation.
- Customer records, service requests with status workflow, timeline and attachments.
- Warranty claims with eligibility check and approve/reject decisions.
- Dealers, service centres, technicians, assignments and repair management with parts.
- In-app notifications with per-user preferences.
- Analytics with date filters and CSV export.
- Simulated subscription plans and invoices (no real payments).
- Platform Super Admin panel for organizations, user accounts and audit logs.

## How organizations benefit
One source of truth for warranty and service data, faster response to customers, auditable claim decisions, measurable technician and dealer performance, and a customer portal that reduces phone follow-ups.`,
  },
  {
    slug: "platform-architecture",
    title: "How the platform is organised",
    category: "overview",
    summary: "Organizations, users, roles and the modules that make up AftercareOS.",
    roles: ALL,
    order: 2,
    body: `## Organizations (tenants)
Every business that signs up gets its own **Organization**. All operational records — products, customers, warranties, requests, claims, repairs, dealers, technicians, notifications and audit logs — belong to one organization. Users only see records from their own organization; the backend filters every query by the user's organization.

## Users and roles
Each user has exactly one role:
- **Platform Super Admin** — operates the platform itself (organizations, user accounts, audit logs).
- **Organization Owner** and **Organization Admin** — manage their organization end to end.
- **Service Manager** — runs day-to-day service operations.
- **Dealer** — sees their own requests and claims.
- **Technician** — sees work assigned to them and their repairs.
- **Customer** — sees their own products, requests and repair progress.

## Modules
- **Products** — categories, models, serial numbers.
- **Warranty** — policies, rules, registrations, eligibility.
- **Customers** — customer profiles linked to products and requests.
- **Service Requests** — request lifecycle, timeline, attachments, assignment.
- **Warranty Claims** — claim submission, eligibility, approve/reject.
- **Repairs** — repair records, diagnosis, notes, parts, customer confirmation.
- **Dealers & Centres** — dealer and service centre records.
- **Technicians** — technician profiles and workload.
- **Analytics** — live metrics, charts, CSV exports.
- **Notifications** — in-app alerts and preferences.
- **Billing** — simulated plans, subscription and invoices.
- **Settings** — organization profile, team, invitations, audit log.
- **Platform Admin** — organizations, user accounts, audit logs.

## Navigation
The left sidebar shows only the modules your role can use. The Help & Documentation item is available to every role.`,
  },
  {
    slug: "getting-started-owner",
    title: "Getting started as an organization",
    category: "getting_started",
    summary: "Create your organization, add products, set up warranty and invite your team.",
    roles: ["org_owner", "org_admin"],
    order: 1,
    body: `## 1. Create your organization
Open **Register** from the public website, enter your organization name, industry, your name, email and a password of at least 8 characters. You become the **Organization Owner** and are signed in automatically.

## 2. Add your product catalogue
Go to **Products**:
1. Add a **category** (for example "Water purifier").
2. Create a **model** under that category with a name and description.
3. Add **serial numbers** to the model — these are the individual units you will register to customers.

Serial numbers must be unique within your organization.

## 3. Create a warranty policy
Go to **Warranty** → **Create policy**. Give it a name, duration in months, start basis (from invoice date, installation date or activation date) and any coverage rules or exclusions. Policies are used to calculate warranty eligibility.

## 4. Register a product to a customer
In **Warranty** → **Register product**, pick a serial number, a customer and a policy. The backend calculates the warranty start and expiry dates and stores the registration.

## 5. Invite your team
Go to **Settings** → **Invite user**, choose an email and a role (Service Manager, Dealer, Technician, etc.). The invitation creates a one-time token. Share the token with the user so they can accept it via the invitation endpoint.

## 6. Start receiving service requests
Customers can submit requests from the public **Customer portal** (/portal) or you can create them from **Service Requests**. Assign a technician, review claims, track repairs and watch the dashboard update.`,
  },
  {
    slug: "getting-started-customer",
    title: "Getting started as a customer",
    category: "getting_started",
    summary: "Register your product, check warranty and raise your first service request.",
    roles: ["customer"],
    order: 2,
    body: `## 1. Sign in
Use the account provided by your product's manufacturer or dealer. If you do not have an account, you can still use the public **Customer portal** at /portal without signing in.

## 2. Add your product
Open **My Products** and enter the serial number printed on your product. If the serial is in the manufacturer's registry, it is linked to your account and its warranty status is shown.

## 3. Check warranty status
Your dashboard shows each product with its model, serial number, expiry date and a status badge: **active**, **expired**, **no policy** or **not registered**.

## 4. Raise a service request
Open **My Requests** → **New request**, choose the product, an issue category and describe the problem. You can attach a photo or PDF (up to 5 MB). You receive a reference number such as SR-2026-000001.

## 5. Track progress
Open the request to see its status and full timeline. When a technician completes a repair, open **Repair Progress** and confirm the repair to close the loop.

## 6. Notifications
The bell icon shows unread notifications. Open **Notifications** to mark them read and choose which updates you want to receive.`,
  },
  {
    slug: "getting-started-staff",
    title: "Getting started as service staff",
    category: "getting_started",
    summary: "Triage requests, assign technicians, review claims and track repairs.",
    roles: ["service_manager", "technician", "dealer"],
    order: 3,
    body: `## Service Manager
1. Open **Service Requests** to see all requests in your organization.
2. Open a request and move it through the workflow: **submitted → under_review → approved**.
3. Assign a technician and/or service centre from the request panel. The request becomes **assigned** and the technician is notified.
4. Review **Warranty Claims**: check eligibility, then approve or reject with a reason.
5. Track work in **Repairs** and monitor workload in **Analytics**.

## Technician
1. Open **Assigned Requests** to see only the requests assigned to you.
2. Update the status as you work: **in_progress**, **waiting_parts**, **waiting_customer**, **resolved**.
3. Open **My Repairs** to record diagnosis, repair notes, replacement details and parts, then mark the repair **completed**.
4. The customer is notified and can confirm the repair.

## Dealer
1. **My Requests** lists requests linked to you as dealer.
2. **My Claims** lists claims linked to your requests.
3. Use **Notifications** to follow updates.`,
  },
  {
    slug: "dashboard-org",
    title: "Organization Owner / Admin dashboard",
    category: "dashboards",
    summary: "Live overview of products, warranties, requests, claims, repairs, dealers and technicians.",
    roles: ["org_owner", "org_admin"],
    order: 1,
    body: `## Purpose
Gives organization owners and admins a live snapshot of the whole after-sales operation. Every number is read from the database through the analytics overview endpoint.

## Metric cards
- **Total products** — number of product models in your catalogue. The hint shows how many serial numbers are in the registry.
- **Registered customers** — number of customer records in your organization.
- **Active warranties** — warranty registrations whose expiry date is in the future. The hint shows how many are expired.
- **Service requests** — total requests. The hint shows how many are still open (not closed, cancelled or rejected).
- **Pending claims** — claims waiting for a decision.
- **Completed repairs** — repairs with status completed.
- **Dealers** — dealer records in your organization.
- **Technicians** — technician records in your organization.

## Charts
- **Service overview (last 6 months)** — area chart of service requests created per month and repairs completed per month.
- **Request status** — donut chart of requests grouped by current status, with a legend showing counts.
- **Warranty status** — percentage of product models with an active warranty registration, with a link to the Warranty page.
- **Top products** — product models ranked by number of warranty registrations.
- **Recent activity** — the latest audit log entries for your organization.

## Actions
- **Open analytics** — goes to the Analytics page for date-filtered reports and CSV exports.
- **View details** on the warranty card — opens the Warranty page.
- Sidebar links to every module.

## Related information
Products → Products page; warranties → Warranty page; requests → Service Requests; claims → Warranty Claims; repairs → Repairs.`,
  },
  {
    slug: "dashboard-manager",
    title: "Service Manager dashboard",
    category: "dashboards",
    summary: "Triage queue, request status chart, technician list and resolution time.",
    roles: ["service_manager"],
    order: 2,
    body: `## Purpose
A working view for the person coordinating service operations: what is open, what needs attention and who is available.

## Metric cards
- **Open requests** — requests not in closed, cancelled or rejected status.
- **Pending claims** — claims awaiting a decision.
- **In progress** — requests in assigned, in_progress, waiting_parts or waiting_customer status.
- **Avg resolution** — average number of days between request creation and resolution, calculated from resolved requests. Shows a dash when no request has been resolved yet.

## Charts and tables
- **Request status** — donut chart of all requests by status.
- **Requests needing attention** — up to six open requests with reference, serial, category, status and assigned technician. **View all** opens the Service Requests page.
- **Assigned technicians** — cards for each technician with service centre and skills. **Manage** opens the Technicians page.

## Actions
Use the sidebar to open Service Requests (assign, transition, attach files), Warranty Claims (review and decide), Repairs (track work), Dealers & Centres, Technicians, Analytics and Notifications.`,
  },
  {
    slug: "dashboard-dealer",
    title: "Dealer dashboard",
    category: "dashboards",
    summary: "Your requests, open count, claims and approval status.",
    roles: ["dealer"],
    order: 3,
    body: `## Purpose
Shows the dealer only the requests and claims linked to their dealer record.

## Metric cards
- **My requests** — requests where you are the dealer.
- **Open** — those not closed, rejected or cancelled.
- **My claims** — claims linked to your requests.
- **Approved claims** — claims with decision approved.

## Charts and lists
- **Requests by status** — bar chart of your requests grouped by status.
- **Recent claims** — up to six claims with reference, serial and decision badge. **View all** opens My Claims.

## Actions
Sidebar: Dashboard, My Requests, My Claims, Notifications. Dealers cannot create requests or claims from the UI; those are raised by staff or the customer.`,
  },
  {
    slug: "dashboard-technician",
    title: "Technician dashboard (My Jobs)",
    category: "dashboards",
    summary: "Assigned jobs, active work, completed repairs and today's work table.",
    roles: ["technician"],
    order: 4,
    body: `## Purpose
A focused list of the work assigned to you.

## Metric cards
- **Assigned** — all requests assigned to you.
- **In progress** — assigned requests not yet resolved, closed, rejected or cancelled.
- **Repairs completed** — your repairs with status completed.
- **Total repairs** — all repairs assigned to you.

## Table
**Today's work** lists up to eight assigned requests with reference, serial, customer, category and status. **View all** opens Assigned Requests.

## Actions
Open **Assigned Requests** to update status and add notes; open **My Repairs** to record diagnosis, parts and completion.`,
  },
  {
    slug: "dashboard-customer",
    title: "Customer dashboard",
    category: "dashboards",
    summary: "Your products, warranty status, requests and open count.",
    roles: ["customer"],
    order: 5,
    body: `## Purpose
A personal view of your registered products and service requests.

## Metric cards
- **My products** — serial numbers registered to your account.
- **Active warranties** — products whose warranty status is active.
- **My requests** — service requests you created.
- **Open requests** — requests not resolved, closed, rejected or cancelled.

## Lists
- **My products** — up to five products with model, serial, expiry date and warranty badge. **Manage** opens My Products.
- **My requests** — up to five requests with reference, serial and status. **View all** opens My Requests.

## Actions
Sidebar: My Dashboard, My Products, My Requests, Repair Progress, Notifications, Profile.`,
  },
  {
    slug: "dashboard-superadmin",
    title: "Platform Super Admin dashboard",
    category: "dashboards",
    summary: "Platform-wide organization, user and activity overview.",
    roles: ["super_admin"],
    order: 6,
    body: `## Purpose
Gives the platform operator a view across all organizations without exposing confidential customer records in the UI.

## Metric cards
- **Total organizations**, **Active organizations**, **Total users**, **Suspended** organizations.
- **Service requests**, **Warranty claims**, **Registered products** across the platform.

## Tables
- **Organizations** — name, industry and subscription status. **Manage** opens Organizations.
- **Recent platform activity** — latest audit log entries with actor and time. **Audit logs** opens the full log.

## Actions
Sidebar: Platform Overview, Organizations (change subscription status), User Accounts (activate/deactivate), Audit Logs, Notifications.`,
  },
  {
    slug: "feature-products",
    title: "Products and serial numbers",
    category: "features",
    summary: "Categories, models and the serial-number registry.",
    roles: ["org_owner", "org_admin", "service_manager"],
    order: 1,
    body: `## What it does
Maintains your product catalogue: **categories** group products, **models** describe a product, and **serial numbers** (units) are the individual items you sell and service.

## How to use it
- **Add category** — creates a product category in your organization.
- **Create model** — creates a model under a category with a name and description.
- **Add serial** — adds a serial number to a model. Serial numbers must be unique within your organization; duplicates are rejected by the backend.
- **Delete serial** — removes a serial number. A serial that is referenced by a service request cannot be deleted.

## Notes
- Product models and categories are managed by organization admins; service managers can view them.
- Serial numbers are what customers register and what warranty registrations and service requests point to.`,
  },
  {
    slug: "feature-warranty",
    title: "Warranty policies and registration",
    category: "features",
    summary: "Create policies, register products and check eligibility.",
    roles: ["org_owner", "org_admin", "service_manager"],
    order: 2,
    body: `## Warranty policies
A policy defines the warranty duration in months, the start basis (invoice date, installation date or activation date), coverage conditions and exclusions. Create one from **Warranty** → **Create policy**.

## Registering a product
**Register product** links a serial number, a customer and a policy. The backend calculates the warranty start date from the chosen basis and the expiry date from the duration, and stores the registration.

## Checking eligibility
**Check entitlement** asks the backend whether a serial number is currently covered. The result is one of: active, expired, no policy or not registered. Eligibility is always calculated on the server — it is not an editable field.

## Warranty history
The Warranty page lists registrations with customer, serial, policy, start and expiry dates and status. Use the export action to download warranty data as CSV.`,
  },
  {
    slug: "feature-customers",
    title: "Customers",
    category: "features",
    summary: "Customer records linked to products, warranties and requests.",
    roles: ["org_owner", "org_admin", "service_manager"],
    order: 3,
    body: `## What it does
Stores the customers of your organization: name, phone, email and address. Customers are linked to warranty registrations and service requests.

## How to use it
Open **Customers** to see the list and search. Use **Save customer** to add a new customer. Customer records are created by staff; customers themselves sign in with a customer account to see their own products and requests.

## Notes
Only the information needed for service and warranty is stored. Customer records are scoped to your organization.`,
  },
  {
    slug: "feature-requests",
    title: "Service requests",
    category: "features",
    summary: "Raise, triage, assign and track service requests with a full timeline.",
    roles: ["org_owner", "org_admin", "service_manager", "technician", "customer"],
    order: 4,
    body: `## What it does
A service request records a problem reported for a product serial number. Each request has a reference number (for example SR-2026-000001), a category, a description, attachments, an assigned technician and service centre, a status and a timeline of events.

## Statuses
**submitted → under_review → approved → assigned → in_progress → waiting_parts / waiting_customer → resolved → closed**, plus **cancelled** and **rejected**.

## How to use it
- **New request** (staff and customers) — choose the product serial, category and description, and attach a photo or PDF up to 5 MB.
- **Open a request** — see details, timeline and attachments.
- **Change status** — staff move the request through the workflow; customers can cancel their own request.
- **Assign** — staff pick a technician and/or service centre; the request becomes assigned and the technician is notified.
- **Attachments** — JPEG, PNG, WebP or PDF, maximum 5 MB.

## Notes
Technicians only see requests assigned to them. Customers only see their own requests.`,
  },
  {
    slug: "feature-claims",
    title: "Warranty claims",
    category: "features",
    summary: "Submit claims, check eligibility and record approve/reject decisions.",
    roles: ["org_owner", "org_admin", "service_manager", "dealer"],
    order: 5,
    body: `## What it does
A warranty claim is a request to cover a repair under warranty. Each claim has a reference number, a linked service request, a description and a decision history.

## How to use it
- **New claim** (staff) — select the service request and describe the claim.
- **Eligibility** — the backend checks the warranty registration for the product and returns whether it is covered.
- **Review** — open a claim to see details and history.
- **Approve / Reject** — authorised staff record a decision. A rejection requires a reason. The reviewer and time are stored on the claim.

## Notes
Only organization staff can approve or reject claims. Decisions are made by people, never automatically. Dealers see claims linked to their requests.`,
  },
  {
    slug: "feature-repairs",
    title: "Repairs",
    category: "features",
    summary: "Track diagnosis, notes, parts, status and customer confirmation.",
    roles: ["org_owner", "org_admin", "service_manager", "technician", "customer"],
    order: 6,
    body: `## What it does
A repair record tracks the actual work done for a service request: the technician, diagnosis, repair notes, parts used, replacement details, status and completion date.

## Statuses
**scheduled → diagnosing → in_progress → waiting_parts → completed**.

## How to use it
- **New repair** (staff) — link a service request and a technician.
- **Update** — set status, diagnosis, repair notes and replacement details.
- **Complete** — marking a repair completed also resolves the linked service request and notifies the customer.
- **Confirm** (customer) — the customer confirms the completed repair from Repair Progress.

## Notes
Technicians see only their own repairs. Customers see repairs for their own requests.`,
  },
  {
    slug: "feature-network",
    title: "Dealers, service centres and technicians",
    category: "features",
    summary: "Partner records used for assignment and reporting.",
    roles: ["org_owner", "org_admin", "service_manager"],
    order: 7,
    body: `## Dealers
Dealer records store the dealer's name, contact details and location. A dealer user sees requests and claims linked to their dealer record.

## Service centres
Service centre records store name, contact details and location. Requests can be assigned to a service centre, and technicians can belong to one.

## Technicians
Technician records store name, phone, skills and service centre. Assigning a request to a technician notifies them and makes the request visible in their Assigned Requests list.

## How to use it
Open **Dealers & Centres** to add dealers and service centres. Open **Technicians** to add technicians.`,
  },
  {
    slug: "feature-portal",
    title: "Customer portal (public)",
    category: "features",
    summary: "Check warranty by serial, submit a service request and track it without signing in.",
    roles: ALL,
    order: 8,
    body: `## What it does
The public customer portal at **/portal** lets anyone:
- **Check warranty by serial number** — enter a serial to see the product model, organization and warranty status.
- **Submit a service request** — enter your name, phone, serial number, issue category and description.
- **Track a request** — enter the request reference number to see its status and timeline.

## Notes
The portal only shows the information needed to check warranty and track a request. It does not expose customer contact details or other customers' records.`,
  },
  {
    slug: "feature-notifications",
    title: "Notifications",
    category: "features",
    summary: "In-app alerts for requests, claims, repairs and assignments.",
    roles: ALL,
    order: 9,
    body: `## What it does
AftercareOS creates in-app notifications for events such as a new service request, a request assignment, a status update, a claim decision and a completed repair.

## How to use it
- The bell icon in the header shows the unread count.
- Open **Notifications** to see the list, mark one as read or mark all as read.
- **Preferences** let you choose which categories of updates you want: in-app, email, warranty expiry, service updates and claim updates.

## Notes
Notifications are delivered in-app. Email delivery uses the configured email backend; WhatsApp is not implemented.`,
  },
  {
    slug: "feature-analytics",
    title: "Analytics and CSV export",
    category: "features",
    summary: "Date-filtered reports, charts and CSV downloads from live data.",
    roles: ["org_owner", "org_admin", "service_manager"],
    order: 10,
    body: `## What it does
The Analytics page shows live metrics for your organization with an optional date range: product registrations, active and expired warranties, service request volume, average resolution time, pending requests, claim approval rates, repair completion rates, technician workload and dealer performance.

## How to use it
- Set a **start** and **end** date and click **Apply** to filter; **Clear** removes the filter.
- Use the **CSV export** buttons to download requests, claims, warranties or repairs as CSV files.

## Notes
Analytics is available to organization staff. The overview endpoint is restricted to staff roles.`,
  },
  {
    slug: "feature-billing",
    title: "Billing and subscription (simulated)",
    category: "features",
    summary: "Plans, subscription status, usage and simulated invoices.",
    roles: ["org_owner", "org_admin"],
    order: 11,
    body: `## What it does
Billing shows the available plans (Starter, Growth, Business), your organization's current subscription, usage and invoices. It is a **simulation**: no payment gateway is connected and no real money is charged.

## How to use it
- Choose a plan and billing period (monthly or annual) and click to change plan. An unpaid invoice is created.
- Use **Simulate payment** on an invoice to mark it paid.
- Usage shows current counts against plan limits.

## Notes
Payment integration (Razorpay/Stripe) is a future integration and is not implemented.`,
  },
  {
    slug: "feature-settings",
    title: "Settings, team and audit log",
    category: "features",
    summary: "Organization profile, team members, invitations and audit history.",
    roles: ["org_owner", "org_admin"],
    order: 12,
    body: `## Organization profile
Edit your organization's name, industry, contact email, phone, GSTIN and address and click **Save changes**.

## Team
The team table lists users in your organization with role and active status. Use **Deactivate** / **Activate** to toggle a user's account. You cannot deactivate your own account.

## Invitations
**Invite user** creates an invitation with an email and role. The invitation token is shown in the pending invitations list. The invited person accepts it through the invitation endpoint with a password of at least 8 characters.

## Audit log
The audit log lists sensitive actions in your organization with actor, action and time.`,
  },
  {
    slug: "feature-platform-admin",
    title: "Platform administration",
    category: "features",
    summary: "Organizations, user accounts and audit logs for the platform operator.",
    roles: ["super_admin"],
    order: 13,
    body: `## Organizations
The Organizations page lists every organization with industry, contact details and subscription status. You can change an organization's status between trialing, active, suspended and cancelled.

## User accounts
The User Accounts page lists all non-super-admin users across organizations. You can activate or deactivate an account.

## Audit logs
The Audit Logs page shows platform-wide audit entries with organization, actor, action and time.

## Notes
The Super Admin panel is for platform operations. It does not provide a customer-record browser; operational data stays with each organization.`,
  },
  {
    slug: "role-super-admin",
    title: "Role guide: Platform Super Admin",
    category: "roles",
    summary: "What the platform operator can access and how to use it.",
    roles: ["super_admin"],
    order: 1,
    body: `## Introduction
The Platform Super Admin operates AftercareOS itself: organizations, user accounts and platform-wide audit logs.

## Dashboard
Platform Overview shows total, active and suspended organizations, total users, service requests, warranty claims and registered products, plus the organizations table and recent platform activity.

## Permissions
- View and manage all organizations and change subscription status.
- View all non-super-admin user accounts and activate/deactivate them.
- View platform-wide audit logs.
- Manage Help Center articles.

## Modules
Platform Overview, Organizations, User Accounts, Audit Logs, Notifications, Help & Documentation.

## Common workflows
1. **Suspend an organization** — Organizations → change status to suspended.
2. **Deactivate a user** — User Accounts → Deactivate.
3. **Review activity** — Audit Logs → filter by time.

## Common errors
- **403 on organization pages** — those pages are for organization staff; use the platform pages instead.
- **Cannot deactivate a super admin** — super admin accounts are excluded from the platform user list.`,
  },
  {
    slug: "role-org-admin",
    title: "Role guide: Organization Owner / Admin",
    category: "roles",
    summary: "Full control of your organization's after-sales operation.",
    roles: ["org_owner", "org_admin"],
    order: 2,
    body: `## Introduction
Organization Owners and Admins manage everything inside their organization: catalogue, warranties, customers, service operations, partners, billing and team.

## Dashboard
The organization dashboard shows live counts for products, customers, warranties, requests, claims, repairs, dealers and technicians, plus charts and recent activity.

## Permissions
- Full access to all modules in your organization.
- Manage team members and invitations.
- Manage organization settings and billing (simulated).
- Manage Help Center articles.

## Modules
Dashboard, Products, Customers, Warranty, Service Requests, Warranty Claims, Repairs, Dealers & Centres, Technicians, Analytics, Notifications, Billing, Settings, Help & Documentation.

## Step-by-step: first week
1. Products → add category, model and serial numbers.
2. Warranty → create a policy, register a product to a customer.
3. Settings → invite a Service Manager and a Technician.
4. Service Requests → create or receive a request, assign a technician.
5. Claims → review and decide.
6. Repairs → track to completion.
7. Analytics → review performance and export CSV.

## Common errors
- **"Serial number already exists"** — serial numbers must be unique in your organization.
- **403 on a page** — your session may have expired; sign in again.`,
  },
  {
    slug: "role-service-manager",
    title: "Role guide: Service Manager",
    category: "roles",
    summary: "Triage requests, assign work, review claims and track repairs.",
    roles: ["service_manager"],
    order: 3,
    body: `## Introduction
The Service Manager runs day-to-day service operations: triaging requests, assigning technicians and service centres, reviewing warranty claims and tracking repairs.

## Dashboard
Shows open requests, pending claims, in-progress requests, average resolution time, a request status chart, requests needing attention and the technician list.

## Permissions
- View and manage service requests, claims, repairs, dealers, service centres and technicians.
- View analytics and export CSV.
- Cannot access Products, Customers, Warranty, Billing or Settings (organization admin only).

## Modules
Dashboard, Service Requests, Warranty Claims, Repairs, Dealers & Centres, Technicians, Analytics, Notifications, Help & Documentation.

## Step-by-step: handling a request
1. Open **Service Requests** and open a new request.
2. Move it to **under_review**, then **approved**.
3. Assign a technician and/or service centre — status becomes **assigned**.
4. The technician updates status and records the repair.
5. When the repair is completed the request becomes **resolved**; close it when done.

## Common errors
- **403 on Products/Customers** — those modules are restricted to organization admins.
- **Cannot approve a claim without a reason on reject** — a rejection reason is required.`,
  },
  {
    slug: "role-dealer",
    title: "Role guide: Dealer",
    category: "roles",
    summary: "Follow your customers' requests and claims.",
    roles: ["dealer"],
    order: 4,
    body: `## Introduction
A Dealer account is linked to a dealer record in the organization. It shows the requests and claims associated with that dealer.

## Dashboard
Shows my requests, open requests, my claims and approved claims, a requests-by-status chart and recent claims.

## Permissions
- View requests and claims linked to your dealer record.
- View and manage your notifications.
- Cannot create requests or claims, and cannot access other modules.

## Modules
Dashboard, My Requests, My Claims, Notifications, Help & Documentation.

## Common workflow
1. Open **My Requests** to see the status of requests linked to you.
2. Open **My Claims** to see claim decisions.
3. Watch **Notifications** for updates.

## Common errors
- **Empty lists** — no requests or claims are linked to your dealer record yet; ask your service manager.`,
  },
  {
    slug: "role-technician",
    title: "Role guide: Technician",
    category: "roles",
    summary: "Work on assigned jobs and record repairs.",
    roles: ["technician"],
    order: 5,
    body: `## Introduction
A Technician account sees only the service requests assigned to them and their own repairs.

## Dashboard
Shows assigned jobs, in-progress work, completed repairs, total repairs and the today's work table.

## Permissions
- View assigned requests and update their status.
- View and update own repairs.
- View notifications.
- Cannot access customers, products, claims, analytics or settings.

## Modules
My Jobs, Assigned Requests, My Repairs, Notifications, Help & Documentation.

## Step-by-step: completing a job
1. Open **Assigned Requests** and open the request.
2. Set status to **in_progress** (or **waiting_parts** / **waiting_customer** if blocked).
3. Open **My Repairs** and update diagnosis, repair notes and replacement details.
4. Mark the repair **completed** — the request becomes resolved and the customer is notified.
5. The customer confirms the repair.

## Common errors
- **Request not visible** — it is not assigned to you; ask your service manager.`,
  },
  {
    slug: "role-customer",
    title: "Role guide: Customer",
    category: "roles",
    summary: "Manage your products, warranty status, requests and repair progress.",
    roles: ["customer"],
    order: 6,
    body: `## Introduction
A Customer account shows your own registered products, their warranty status, your service requests and repair progress.

## Dashboard
Shows my products, active warranties, my requests and open requests, plus lists of your products and requests.

## Permissions
- View and register your own products by serial number.
- Create and view your own service requests; cancel your own request.
- View repair progress for your requests and confirm completed repairs.
- Update your profile and password.
- Cannot see other customers' data or any staff module.

## Modules
My Dashboard, My Products, My Requests, Repair Progress, Notifications, Profile, Help & Documentation.

## Step-by-step: raising a request
1. **My Products** → register your serial number if not already added.
2. **My Requests** → **New request** → choose product, category, describe the issue, attach a photo/PDF.
3. Track the status and timeline in the request.
4. When the repair is completed, open **Repair Progress** and confirm.

## Common errors
- **"Serial not found"** — check the serial number printed on the product; it must be in the manufacturer's registry.
- **403 on a page** — that page is for staff roles.`,
  },
  {
    slug: "workflow-end-to-end",
    title: "End-to-end after-sales workflow",
    category: "workflows",
    summary: "How products, warranty, requests, claims, assignments and repairs connect.",
    roles: ALL,
    order: 1,
    body: `## The implemented flow
1. **Product catalogue** — admin creates a category, a model and serial numbers (Products).
2. **Warranty policy** — admin creates a policy with duration and start basis (Warranty).
3. **Warranty activation** — admin registers a serial number to a customer and policy; the backend calculates start and expiry dates (Warranty).
4. **Customer service request** — customer or staff creates a request for a serial number with category, description and attachments (Service Requests / Customer portal).
5. **Triage** — staff move the request submitted → under_review → approved.
6. **Claim review** — staff create a claim on the request, check eligibility and approve or reject with a reason (Warranty Claims).
7. **Service assignment** — staff assign a technician and/or service centre; the request becomes assigned and the technician is notified (Service Requests).
8. **Repair tracking** — technician updates request status and records a repair with diagnosis, notes and parts (Repairs).
9. **Resolution** — completing the repair resolves the request and notifies the customer; the customer confirms the repair.
10. **Closure** — staff close the resolved request.
11. **Reporting** — dashboards and Analytics reflect all of the above; CSV exports are available.

## Connections that exist
- Serial number → warranty registration → service request → claim → assignment → repair.
- Notifications are created for request creation, assignment, status updates, claim decisions and repair completion.
- Audit log records sensitive actions.

## Not implemented (planned)
- Email/WhatsApp delivery of notifications (in-app only; email uses the configured backend).
- Payment gateway for subscriptions (billing is simulated).
- Warranty expiry reminder job (preference exists, no scheduler).
- Product CSV import (export only).
- Password reset email delivery.`,
  },
  {
    slug: "workflow-request-statuses",
    title: "Request and repair status reference",
    category: "workflows",
    summary: "What each status means and who moves it.",
    roles: ALL,
    order: 2,
    body: `## Service request statuses
- **submitted** — created, not yet reviewed.
- **under_review** — staff are checking the request.
- **approved** — accepted for service.
- **assigned** — a technician or service centre is assigned.
- **in_progress** — work has started.
- **waiting_parts** — blocked on spare parts.
- **waiting_customer** — waiting for information or confirmation from the customer.
- **resolved** — work completed (set automatically when a repair is completed).
- **closed** — finished and closed by staff.
- **cancelled** — cancelled by the customer or staff.
- **rejected** — not accepted.

## Repair statuses
- **scheduled** — repair created.
- **diagnosing** — technician is diagnosing.
- **in_progress** — repair underway.
- **waiting_parts** — waiting for parts.
- **completed** — repair finished; request becomes resolved.

## Claim decisions
- **pending** — awaiting review.
- **approved** — covered under warranty.
- **rejected** — not covered; a reason is required.`,
  },
  {
    slug: "faq-general",
    title: "General FAQ",
    category: "faq",
    summary: "Common questions about accounts, roles and data.",
    roles: ALL,
    order: 1,
    body: `## How do I create an organization?
Use **Register** on the public website. You become the Organization Owner and are signed in.

## How do I add a team member?
Organization admins open **Settings → Invite user**, choose an email and role, and share the invitation token. The user accepts it with a password.

## Why can't I see a page in the sidebar?
The sidebar only shows modules your role can use. If you open a restricted URL directly, the backend returns 403.

## Is my organization's data visible to other organizations?
No. Every record belongs to one organization and the backend filters queries by the signed-in user's organization.

## Can I change my password?
Yes — open **Profile** and use the change password form.

## Does AftercareOS charge money?
Billing is a simulation. No payment gateway is connected and no real payment is taken.`,
  },
  {
    slug: "faq-products-warranty",
    title: "Products and warranty FAQ",
    category: "faq",
    summary: "Serial numbers, warranty policies and eligibility.",
    roles: ALL,
    order: 2,
    body: `## How do I register a product?
Staff: **Warranty → Register product**, choose serial, customer and policy. Customers: **My Products**, enter the serial number.

## Why is my serial number rejected as duplicate?
Serial numbers must be unique within an organization. Check the Products page for the existing serial.

## How is warranty eligibility calculated?
The backend uses the warranty registration for the serial: the start date comes from the policy's start basis and the expiry date from the duration. The result is active, expired, no policy or not registered.

## Can I edit the warranty expiry date directly?
No. Eligibility is calculated by the backend from the policy and registration, not edited on the frontend.

## How do I check warranty without an account?
Open the public **Customer portal** (/portal) and use **Check warranty by serial number**.`,
  },
  {
    slug: "faq-service",
    title: "Service, claims and repairs FAQ",
    category: "faq",
    summary: "Requests, claims, assignments and repair completion.",
    roles: ALL,
    order: 3,
    body: `## How do I submit a service request?
Customers: **My Requests → New request** or the public portal. Staff: **Service Requests → New request**.

## How do I track a request?
Open the request to see its status and timeline, or use **Track a request** on the public portal with the reference number.

## Who can approve a warranty claim?
Only organization staff (owner, admin, service manager). A rejection requires a reason, and the reviewer and time are recorded.

## How do I assign a technician?
Staff open the request and choose a technician and/or service centre. The request becomes assigned and the technician is notified.

## What happens when a repair is completed?
The linked service request becomes resolved and the customer is notified. The customer can confirm the repair from Repair Progress.

## What file types can I attach?
JPEG, PNG, WebP or PDF, up to 5 MB.`,
  },
  {
    slug: "troubleshooting-access",
    title: "Access and login problems",
    category: "troubleshooting",
    summary: "Login failures, 403 errors and session expiry.",
    roles: ALL,
    order: 1,
    body: `## I am redirected to the login page
Your session token is missing or expired (access tokens last 2 hours). Sign in again.

## I see "Request failed (403)" or a permission message
Your role does not have access to that module. Check the Role-Based Guides for what your role can use. If you believe you should have access, ask your organization admin to check your role.

## I forgot my password
Password reset email delivery is not implemented. Ask your organization admin to help you regain access.

## My account is deactivated
An organization admin or platform admin can deactivate accounts. Ask them to reactivate it.

## The page shows "Loading…" for a long time
The backend may be starting up (for example a free Render instance waking from sleep). Wait a moment and reload.`,
  },
  {
    slug: "troubleshooting-data",
    title: "Data not appearing or actions failing",
    category: "troubleshooting",
    summary: "Empty lists, duplicate serials, upload errors and delete failures.",
    roles: ALL,
    order: 2,
    body: `## A record I created is not in the list
Check the filters and search on the page, and confirm you are signed in to the right organization. Lists are paginated (25 per page).

## "Serial number already exists"
Serial numbers must be unique within your organization. Use a different serial or find the existing one in Products.

## Attachment upload rejected
Files must be JPEG, PNG, WebP or PDF and no larger than 5 MB.

## Deleting a serial number fails
A serial number referenced by a service request cannot be deleted. Resolve or remove the reference first.

## A dashboard number looks wrong
Dashboard numbers come from live database records. Check the date filter on Analytics and confirm the records exist in the relevant module.

## CSV export fails
Exports are available to organization staff. If the download does not start, check that you are signed in and try again.`,
  },
  {
    slug: "support-contact",
    title: "Contact and support",
    category: "support",
    summary: "Where to get help and how to report an issue.",
    roles: ALL,
    order: 1,
    body: `## Getting help
- Use the **Help & Documentation** search to find answers about any module, button or workflow.
- Check the **Troubleshooting** section for common errors.
- Your organization admin can manage roles, invitations and account activation.

## Reporting an issue
When reporting a problem, include:
- The page or module where it happened.
- What you expected and what happened instead.
- Any error message shown on screen.
- The reference number of the request, claim or repair involved.

## Platform information
AftercareOS is an open-source project (MIT License). Source code, issues and documentation are available in the project repository.`,
  },
];

export const ARTICLES: DocArticle[] = [...BASE_ARTICLES, ...EXTRA_ARTICLES];

export function visibleArticles(role: Role): DocArticle[] {
  return ARTICLES.filter((a) => a.roles.length === 0 || a.roles.includes(role));
}

export function searchArticles(articles: DocArticle[], query: string): DocArticle[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  return articles
    .map((a) => {
      const hay = `${a.title} ${a.summary} ${a.body} ${a.category}`.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (!hay.includes(t)) return { a, score: -1 };
        score += (a.title.toLowerCase().includes(t) ? 5 : 0) + (a.summary.toLowerCase().includes(t) ? 2 : 0) + 1;
      }
      return { a, score };
    })
    .filter((x) => x.score >= 0)
    .sort((x, y) => y.score - x.score)
    .map((x) => x.a);
}
