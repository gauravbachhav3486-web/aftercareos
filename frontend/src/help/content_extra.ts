import type { DocArticle } from "./content";

const ALL: any[] = [];
const FINANCE: any[] = ["org_owner", "org_admin", "finance_manager", "auditor"];
const ADMINS: any[] = ["org_owner", "org_admin"];

export const EXTRA_ARTICLES: DocArticle[] = [
  {
    slug: "payments-overview",
    title: "Payments & Audit — what it does",
    category: "payments",
    summary: "How AftercareOS records organisation UPI collections and why only verified payments are shown.",
    roles: FINANCE,
    order: 1,
    body: `## What this module is
Payments & Audit lets an organisation collect money directly into its own UPI account (PhonePe, Google Pay or any UPI ID) and keep a central record of every payment that a payment provider has confirmed.

## The one rule
Only **successfully completed and verified** payments appear in Payment History, the Audit Dashboard, reports and exports. Pending, failed, cancelled or unverified attempts are never shown as collections.

## Why static QR codes are not enough
A static UPI QR code only contains your UPI ID. It does not send any notification to AftercareOS when someone pays. So a payment is recorded only when:
- a connected payment provider (Razorpay, Cashfree, PhonePe PG) sends a signed webhook, or
- an authorised merchant/bank settlement report is imported and matched by UTR and amount.

## What you can do here
- **Audit Dashboard** — totals, today's and this month's collections, method breakdown and average transaction amount, all calculated from verified payments only.
- **Verified Payments** — the transaction table with filters, CSV export and printable receipts.
- **Payment Requests** — create an amount-specific request with a unique reference and a public payment page.
- **Payment Settings** — add your UPI IDs and QR images, set a default method, enable or disable a method.
- **Audit Logs** — a tamper-evident trail of configuration changes, verifications, receipts and exports.

## What AftercareOS does not do
- It does not deduct any commission on direct UPI payments.
- It never asks for or stores UPI PINs, OTPs, card CVVs or banking passwords.
- It does not claim real-time tracking for a static QR without a connected provider.`,
  },
  {
    slug: "payments-setup",
    title: "Set up your payment methods",
    category: "payments",
    summary: "Step-by-step: add a UPI ID and QR code, choose a default method, and understand what is verified.",
    roles: FINANCE,
    order: 2,
    body: `## Who can do this
Organization Owner, Organization Admin and Finance Manager can add or change payment methods. Auditors have read-only access.

## Steps
1. Open **Payments & Audit** from the sidebar.
2. Go to the **Payment Settings** tab.
3. Click **Add payment method**.
4. Choose the provider (PhonePe, Google Pay, UPI or Other), give it a label, and enter the organisation UPI ID.
5. Upload the QR image (JPEG, PNG or WebP, up to 5 MB).
6. Tick **Default** if this should be the method shown first to customers.
7. Save. The method appears in the list with a preview of the QR code.

## Changing or removing a method
- Use the toggle to enable or disable a method without deleting it.
- Use **Set default** to change which method is shown first.
- Removing a method keeps all historical verified transactions — they are financial records and are never deleted.

## What happens after you save
A configuration change is written to the Payments audit log with your name and the time. Customers opening a payment request will see the enabled methods and the default one first.

## Common mistakes
- Uploading a screenshot that is not a QR image — the upload is rejected.
- Entering a UPI ID with spaces — remove spaces and try again.
- Expecting payments to appear automatically after adding a static QR — they will not. Connect a provider or import a settlement report.`,
  },
  {
    slug: "payments-verification",
    title: "How a payment gets verified",
    category: "payments",
    summary: "Webhook verification, amount checks, duplicate protection and report reconciliation explained.",
    roles: FINANCE,
    order: 3,
    body: `## Automatic confirmation (webhook)
When a provider confirms a payment it calls AftercareOS at /api/payments/webhooks/<provider>/. The backend then:
1. Verifies the webhook signature using the provider's secret.
2. Rejects the event if the signature is wrong.
3. Ignores duplicate events using the provider event ID.
4. Matches the payment to your organisation and payment request.
5. Checks the amount against the requested amount.
6. Saves the transaction with the provider reference, UTR, amount, method and payment time.
7. Generates a receipt and writes an audit event.
8. Notifies your organisation's finance users.

## Manual reconciliation (static QR)
If you use a static QR, download the settlement or bank statement report and import it in **Payments & Audit → Reconcile**. Each row is matched by UTR and amount. Only matched rows become verified transactions; unmatched rows stay in the internal verification log and never appear in Payment History.

## What is rejected
- Wrong signature.
- Amount that does not match the payment request.
- Duplicate UTR or provider reference.
- Events for a different organisation or account.

## What you will see
- **Verified Payments** — only successful, verified transactions.
- **Verification events** (API) — internal log of accepted and rejected attempts, useful for troubleshooting.

## Honest limit
Without a connected provider or an imported report, AftercareOS cannot know that a payment happened. It will not guess.`,
  },
  {
    slug: "payments-receipts-reports",
    title: "Receipts, exports and audit logs",
    category: "payments",
    summary: "Download a receipt, export verified transactions to CSV, and read the payment audit trail.",
    roles: FINANCE,
    order: 4,
    body: `## Receipt
Open **Verified Payments**, click a transaction and choose **Receipt**. The receipt shows the transaction ID, UTR, amount, payer details (when the provider supplied them), receiver organisation, method, payment time, verification time and source. Use the browser print dialog to save it as a PDF.

## CSV export
In **Verified Payments**, apply any filters you need and click **Export CSV**. The export contains only the rows currently visible to you — verified transactions only.

## Audit logs
The **Audit Logs** tab lists payment events: account created or updated, QR replaced, payment verified, receipt viewed, report exported. Each entry records the actor, time, action and transaction reference. Entries are append-only and hash-chained, so an ordinary administrator cannot silently edit or delete them.

## Who can export
Owner, Admin, Finance Manager and Auditor can export. Auditors have read-only access to transactions and audit logs.`,
  },
  {
    slug: "reports-analytics",
    title: "Reports & Analytics",
    category: "reports",
    summary: "What the Analytics page shows, how filters work and how to export data.",
    roles: ["org_owner", "org_admin", "service_manager"],
    order: 1,
    body: `## What it is
Analytics turns your live database records into counts, trends and breakdowns: service requests, claims, repairs, technician workload and dealer performance.

## How to use it
1. Open **Analytics** from the sidebar.
2. Set a start and end date to narrow the range.
3. Read the summary cards and charts.
4. Click **Export CSV** to download the current view.

## What the numbers mean
- Every number is a live database query for your organisation. There is no placeholder data.
- Date filters apply to the record's creation date.
- A zero means there are no matching records in the selected range.

## Common mistakes
- Expecting data from another organisation — every query is scoped to your organisation.
- Forgetting to clear the date filter, which can hide recent records.`,
  },
  {
    slug: "settings-security",
    title: "Settings & Security",
    category: "settings_security",
    summary: "Organisation profile, team invitations, roles and account security.",
    roles: ADMINS,
    order: 1,
    body: `## Organisation profile
Open **Settings** to update your organisation name, industry, contact email, phone, GSTIN and address. Changes are saved to your organisation record and recorded in the audit log.

## Team and invitations
- **Invite user** creates an invitation for an email address with a role.
- The invited person accepts the invitation and sets a password.
- You can deactivate or reactivate a user at any time. Deactivated users cannot sign in.

## Roles you can assign
- Organization Admin — manages team, settings and all modules.
- Service Manager — requests, claims, repairs, network, technicians, analytics.
- Finance Manager — verified payments, reconciliation, receipts, exports.
- Auditor — read-only access to verified payments and audit logs.
- Dealer, Technician, Customer — scoped to their own records.

## Security
- Passwords are hashed by the backend; AftercareOS never stores UPI PINs, OTPs or card details.
- Every API request is authorised on the server, not just hidden in the interface.
- Cross-organisation access returns 404.`,
  },
  {
    slug: "account-profile",
    title: "Your account and profile",
    category: "account",
    summary: "Update your name, phone number and password, and sign out safely.",
    roles: ALL,
    order: 1,
    body: `## Update your profile
1. Open **Profile** (customers see it in the sidebar; other roles can open /app/profile).
2. Change your first name, last name or phone number.
3. Save.

## Change your password
Use the password section on the Profile page. Enter your new password twice. You will stay signed in on this device.

## Signing out
Use **Sign out** at the bottom of the sidebar. On a shared computer, always sign out when you finish.

## Forgot your password
Ask your organisation admin to help, or use the contact details on the public website.`,
  },
  {
    slug: "workflow-org-setup",
    title: "Workflow A — New organisation setup",
    category: "workflows",
    summary: "From registration to a working workspace: profile, team, products, warranty and payments.",
    roles: ADMINS,
    order: 1,
    body: `## Starting requirements
You need an email address and a password of at least 8 characters.

## Steps
1. Register your organisation from the public website (**Start free**).
2. Open **Settings** and complete your organisation profile.
3. Invite your team and assign roles (Service Manager, Finance Manager, Auditor, Dealer, Technician).
4. Open **Products** and add a category, a model and serial numbers.
5. Open **Warranty** and create a warranty policy, then register a product.
6. Open **Payments & Audit → Payment Settings** and add your UPI ID and QR code.
7. Review **Analytics** and **Audit Logs** to confirm activity is being recorded.

## Expected result
Your organisation has a working catalogue, warranty policy, team and payment methods, and every action is visible in the audit log.

## Required permissions
Organization Owner or Organization Admin.

## Common errors
- Inviting an email that already has an account — use a different email or ask the person to sign in.
- Adding a duplicate serial number — serials are unique per organisation.`,
  },
  {
    slug: "workflow-user-management",
    title: "Workflow B — User management",
    category: "workflows",
    summary: "Invite a user, assign a role, and deactivate access when someone leaves.",
    roles: ADMINS,
    order: 2,
    body: `## Starting requirements
You must be an Organization Owner or Organization Admin.

## Steps
1. Open **Settings**.
2. In the **Team** card, click **Invite user**.
3. Enter the email address and choose a role.
4. Send the invitation. The pending invitation appears with its token.
5. The invited person accepts the invitation and sets a password.
6. To remove access, click **Deactivate** next to the user.

## Expected result
The new user can sign in and sees only the modules allowed for their role. Deactivated users cannot sign in.

## Common errors
- Choosing the wrong role — deactivate and re-invite with the correct role.
- The invitation email is not delivered automatically; share the invitation token with the person.`,
  },
  {
    slug: "workflow-payments-audit",
    title: "Workflow C — Payments & Audit",
    category: "workflows",
    summary: "Configure payment methods, collect a payment, verify it and review the audit trail.",
    roles: FINANCE,
    order: 3,
    body: `## Starting requirements
You need Organization Owner, Organization Admin or Finance Manager access, and your organisation UPI ID and QR image.

## Steps
1. Open **Payments & Audit → Payment Settings** and add your UPI ID and QR code.
2. Open **Payment Requests** and create a request with an amount and purpose. A unique reference is generated.
3. Share the public payment page link with the customer. They scan the QR and pay in their UPI app.
4. The payment is recorded only after a provider webhook confirms it, or after you import a settlement report and match it.
5. Open **Verified Payments** to see the transaction, its UTR, amount, method and payment time.
6. Open the transaction to view or print the receipt.
7. Open **Audit Logs** to review who changed what and when.

## Expected result
The verified payment appears in Payment History and in the Audit Dashboard totals. Unverified attempts do not appear.

## Common errors
- Payment not appearing — check that a provider is connected or that the report row was imported and matched.
- Amount mismatch — the payment is rejected and logged as a verification event.`,
  },
  {
    slug: "role-finance-manager",
    title: "Finance Manager guide",
    category: "roles",
    summary: "What a Finance Manager can see and do in AftercareOS.",
    roles: ["finance_manager"],
    order: 1,
    body: `## Responsibilities
Keep the organisation's payment records accurate: configure payment methods, reconcile reports, issue receipts and export verified transaction data.

## Available modules
- Dashboard (payments summary)
- Payments & Audit
- Notifications
- Help & Documentation

## Allowed actions
- Add, edit, enable, disable and set default payment methods.
- Create payment requests.
- Import settlement reports and reconcile transactions.
- View verified transactions, generate receipts and export CSV.
- View payment audit logs.

## Restricted actions
- Cannot manage users, products, warranties, service requests or claims.
- Cannot edit or delete verified transactions or audit log entries.

## First recommended action
Open **Payments & Audit → Payment Settings** and add your organisation's UPI ID and QR code.`,
  },
  {
    slug: "role-auditor",
    title: "Auditor guide",
    category: "roles",
    summary: "Read-only access to verified payments, evidence and audit logs.",
    roles: ["auditor"],
    order: 2,
    body: `## Responsibilities
Independently review the organisation's verified payment records and audit trail.

## Available modules
- Dashboard (payments summary)
- Payments & Audit (read-only)
- Notifications
- Help & Documentation

## Allowed actions
- View verified transactions and their verification details.
- View receipts and payment audit logs.
- Export authorised reports.

## Restricted actions
- Cannot create, edit or delete payment methods, requests or transactions.
- Cannot change organisation settings or users.

## First recommended action
Open **Payments & Audit → Verified Payments** and review the transaction list and audit logs.`,
  },
  {
    slug: "onboarding-guide",
    title: "Your first-time onboarding tour",
    category: "getting_started",
    summary: "What the welcome tour covers, how to skip it and how to restart it.",
    roles: ALL,
    order: 1,
    body: `## What it is
The first time you sign in, AftercareOS shows a short welcome tour written for your role. It explains your dashboard, the modules you can use and the first action to take.

## How to use it
- Use **Next** and **Previous** to move through the steps.
- Use **Skip tour** to close it. Your progress is saved.
- Use **Finish** on the last step to mark it complete.

## Restarting the tour
Open **Help & Documentation** and click **Restart onboarding tour**. The tour will appear again on your next dashboard visit.

## Good to know
- The tour is shown once per user. It does not appear again after you finish or skip it.
- Each role has its own tour content.`,
  },
];
