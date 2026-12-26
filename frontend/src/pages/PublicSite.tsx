import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ShieldCheck, ClipboardList, Wrench, Store, BarChart3, Bell, CheckCircle2, ArrowRight, Menu, X,
  Package, Users, Building2, FileCheck2, Lock, Smartphone, Globe2, Mail, MapPin, IndianRupee,
} from "lucide-react";
import Logo from "../components/Logo";

const NAV = [
  { to: "/", label: "Home" }, { to: "/features", label: "Features" }, { to: "/solutions", label: "Solutions" },
  { to: "/industries", label: "Industries" }, { to: "/pricing", label: "Pricing" }, { to: "/about", label: "About" },
  { to: "/docs", label: "Documentation" }, { to: "/contact", label: "Contact" },
];

function PublicLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/"><Logo /></Link>
          <nav className="hidden lg:flex items-center gap-1">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className={`px-3 py-2 rounded-lg text-sm font-medium ${loc.pathname === n.to ? "text-teal bg-teal/5" : "text-slate-600 hover:text-navy"}`}>{n.label}</Link>
            ))}
          </nav>
          <div className="hidden lg:flex items-center gap-2">
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">Start free</Link>
          </div>
          <button className="lg:hidden text-navy" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
        {open && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {NAV.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50">{n.label}</Link>)}
            <div className="flex gap-2 pt-2"><Link to="/login" className="btn-ghost flex-1">Sign in</Link><Link to="/register" className="btn-primary flex-1">Start free</Link></div>
          </div>
        )}
      </header>
      {children}
      <footer className="bg-navy text-slate-300 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8 text-sm">
          <div>
            <Logo dark />
            <p className="mt-3 text-slate-400 text-xs leading-relaxed">Manage Every Warranty. Simplify Every Service. One platform for product warranties, service requests, repairs, dealers and after-sales operations.</p>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Product</div>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/features" className="hover:text-teal">Features</Link></li>
              <li><Link to="/solutions" className="hover:text-teal">Solutions</Link></li>
              <li><Link to="/industries" className="hover:text-teal">Industries</Link></li>
              <li><Link to="/pricing" className="hover:text-teal">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Resources</div>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/docs" className="hover:text-teal">Documentation</Link></li>
              <li><Link to="/about" className="hover:text-teal">About</Link></li>
              <li><Link to="/contact" className="hover:text-teal">Contact</Link></li>
              <li><Link to="/portal" className="hover:text-teal">Customer portal</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Legal</div>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/privacy" className="hover:text-teal">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-teal">Terms of Service</Link></li>
              <li><a href="https://github.com/gauravbachhav3486-web/aftercareos" className="hover:text-teal" target="_blank" rel="noreferrer">GitHub (MIT)</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} AftercareOS · Open source under MIT · Engineered by Gaurav Bachhav
        </div>
      </footer>
    </div>
  );
}

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="max-w-6xl mx-auto px-4 py-14">
      <h2 className="text-2xl md:text-3xl font-bold text-navy tracking-tight">{title}</h2>
      {sub && <p className="text-slate-500 mt-2 max-w-2xl">{sub}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

const FEATURES = [
  { icon: Package, title: "Product & serial registry", text: "Catalogue models, register serial numbers, prevent duplicates per organization, and track ownership history." },
  { icon: ShieldCheck, title: "Warranty engine", text: "Configurable policies with component-level rules. Entitlement is computed by backend logic, never editable in the UI." },
  { icon: ClipboardList, title: "Service requests", text: "Full lifecycle from New to Closed with a timestamped timeline, priority, attachments and assignment." },
  { icon: FileCheck2, title: "Warranty claims", text: "Rule-based eligibility, human approval or rejection with reason, and a complete decision history." },
  { icon: Wrench, title: "Repair management", text: "Diagnosis, repair notes, parts used, replacement details, completion and customer confirmation." },
  { icon: Store, title: "Dealer & service network", text: "Dealers, service centres and technicians with scoped access to only their own work." },
  { icon: BarChart3, title: "Analytics & reports", text: "Live database metrics, trends, technician workload, dealer performance and CSV export." },
  { icon: Bell, title: "Notifications", text: "In-app notifications with read/unread state and per-user preferences. Email is optional." },
  { icon: Lock, title: "Multi-tenant security", text: "Every record is organization-scoped on the backend. Cross-tenant access returns 404." },
  { icon: IndianRupee, title: "Payments & audit", text: "Collect UPI payments into your own account. Only provider-verified transactions appear in history, receipts and reports." },
];

export function Home() {
  return (
    <PublicLayout>
      <section className="bg-gradient-to-b from-[#EEF1F5] to-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal/10 text-teal text-xs font-semibold px-3 py-1">
              <ShieldCheck size={13} /> After-sales service & warranty OS
            </span>
            <h1 className="mt-5 text-4xl md:text-5xl font-bold tracking-tight text-navy leading-[1.1]">
              Manage Every Warranty.<br /><span className="text-teal">Simplify Every Service.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 max-w-xl">
              One platform for product warranties, service requests, repairs, dealers, and after-sales operations.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary px-5 py-2.5">Start free <ArrowRight size={16} /></Link>
              <Link to="/features" className="btn-ghost px-5 py-2.5">Explore features</Link>
              <Link to="/portal" className="btn-ghost px-5 py-2.5">Customer portal</Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1"><CheckCircle2 size={13} className="text-teal" /> Open source (MIT)</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 size={13} className="text-teal" /> Self-hosted, zero paid dependencies</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 size={13} className="text-teal" /> 7 role-based portals</span>
            </div>
          </div>
          <div className="card p-4 shadow-lg">
            <div className="rounded-lg bg-navy p-4 text-white">
              <div className="flex items-center justify-between text-xs text-slate-300"><span>Organization dashboard</span><span className="rounded bg-teal/20 text-teal px-2 py-0.5">Live data</span></div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[["Products", "Package"], ["Active warranties", "ShieldCheck"], ["Open requests", "ClipboardList"], ["Completed repairs", "Wrench"]].map(([l, I]) => (
                  <div key={l} className="rounded-lg bg-white/5 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">{l}</div>
                    <div className="mt-2 h-2 w-2/3 rounded bg-teal/60" />
                    <div className="mt-1.5 h-2 w-1/3 rounded bg-white/20" />
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg bg-white/5 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-2">Service overview</div>
                <div className="flex items-end gap-1.5 h-20">
                  {[35, 55, 40, 70, 60, 85, 65, 90, 75, 95].map((h, i) => <div key={i} className="flex-1 rounded-t bg-teal/70" style={{ height: `${h}%` }} />)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Section title="Everything after the sale, in one system" sub="From serial number to signed-off repair — no spreadsheets, no lost WhatsApp threads.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-5">
              <div className="h-9 w-9 rounded-lg bg-teal/10 text-teal grid place-items-center"><f.icon size={18} /></div>
              <h3 className="font-semibold text-navy mt-3">{f.title}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="How it works" sub="A single connected workflow across every role.">
        <div className="grid md:grid-cols-4 gap-4">
          {[
            ["1", "Register products", "Add models and serial numbers. Customers or dealers register ownership."],
            ["2", "Verify warranty", "Policies and component rules compute entitlement automatically."],
            ["3", "Serve the customer", "Requests are triaged, assigned to a technician and tracked to resolution."],
            ["4", "Learn and improve", "Claims, repairs and analytics show where time and money go."],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-5">
              <div className="h-8 w-8 rounded-full bg-navy text-white grid place-items-center text-sm font-bold">{n}</div>
              <h3 className="font-semibold text-navy mt-3">{t}</h3>
              <p className="text-sm text-slate-500 mt-1.5">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Built for every role" sub="Each role gets its own dashboard, navigation and permissions.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ["Super Admin", "Organizations, accounts, audit logs"], ["Organization Owner", "Full business overview and billing"],
            ["Service Manager", "Requests, claims, repairs, technicians"], ["Dealer", "Sales, registrations, customer requests"],
            ["Technician", "Assigned jobs and repair updates"], ["Customer", "Products, warranty, requests, tracking"],
            ["Organization Admin", "Team, settings, audit"], ["Finance Manager", "Verified payments, reconciliation, receipts"],
            ["Auditor", "Read-only payments and audit logs"], ["Public portal", "Serial lookup and request tracking"],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border border-slate-200 p-4 bg-canvas">
              <div className="font-semibold text-navy text-sm">{t}</div>
              <div className="text-xs text-slate-500 mt-1">{d}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Simple, transparent pricing" sub="Simulated billing in this open-source build — no payment gateway is connected.">
        <div className="grid md:grid-cols-3 gap-4">
          {[["Starter", "₹99", "2 users · 50 requests/mo"], ["Growth", "₹199", "5 users · 200 requests/mo"], ["Business", "₹399", "15 users · 1,000 requests/mo"]].map(([n, p, d], i) => (
            <div key={n} className={`card p-6 ${i === 1 ? "ring-2 ring-teal" : ""}`}>
              {i === 1 && <span className="badge bg-teal text-white mb-2">Most popular</span>}
              <h3 className="font-bold text-navy">{n}</h3>
              <div className="text-3xl font-bold text-navy mt-2">{p}<span className="text-sm font-normal text-slate-500">/month</span></div>
              <p className="text-sm text-slate-500 mt-2">{d}</p>
              <Link to="/register" className="btn-primary w-full mt-5">Get started</Link>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center"><Link to="/pricing" className="link text-sm">Compare all plans →</Link></div>
      </Section>

      <Section title="Frequently asked questions">
        <div className="space-y-3 max-w-3xl">
          {[
            ["Is AftercareOS free to self-host?", "Yes. The code is MIT licensed and runs on Django, PostgreSQL and React with no paid services required."],
            ["Does it support multiple companies?", "Yes. Each organization is isolated at the database query level, with its own users, products and records."],
            ["Can customers check warranty without an account?", "Yes. The public customer portal lets anyone look up a serial number, submit a request and track it."],
            ["Are subscription payments real?", "No. Subscription plans and invoices are simulated and clearly labelled. A payment gateway is not connected for billing."],
            ["Can we collect customer payments through AftercareOS?", "Yes. Organisations add their own UPI QR codes and AftercareOS records only payments confirmed by a connected payment provider or a matched settlement report. No commission is deducted."],
            ["Can I export my data?", "Yes. Analytics and reports export to CSV from live database queries."],
          ].map(([q, a]) => (
            <details key={q} className="card p-4 group">
              <summary className="font-medium text-navy cursor-pointer list-none flex justify-between items-center">{q}<span className="text-teal group-open:rotate-45 transition">+</span></summary>
              <p className="text-sm text-slate-500 mt-2">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="bg-navy text-white">
        <div className="max-w-6xl mx-auto px-4 py-14 text-center">
          <h2 className="text-2xl md:text-3xl font-bold">Ready to modernise your after-sales?</h2>
          <p className="text-slate-300 mt-2">Create an organization in under a minute. No credit card required.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn-primary px-5 py-2.5">Create your organization</Link>
            <Link to="/docs" className="btn-ghost px-5 py-2.5">Read the docs</Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function Features() {
  return (
    <PublicLayout>
      <Section title="Features" sub="A complete after-sales operating system — every module connected to the same database.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-5">
              <div className="h-9 w-9 rounded-lg bg-teal/10 text-teal grid place-items-center"><f.icon size={18} /></div>
              <h3 className="font-semibold text-navy mt-3">{f.title}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </PublicLayout>
  );
}

export function Solutions() {
  return (
    <PublicLayout>
      <Section title="Solutions" sub="One platform, tailored to each team in the after-sales chain.">
        <div className="grid md:grid-cols-2 gap-4">
          {[
            ["Manufacturers", "Track every serial number you ship, manage warranty policies and see failure patterns by model."],
            ["Distributors", "Coordinate dealers and service centres across territories with shared visibility."],
            ["Dealers", "Register customer products, raise service requests and follow claim decisions."],
            ["Service centres", "Receive assigned work, manage technician capacity and record repairs."],
            ["Technicians", "See only your assigned jobs, log diagnosis and parts, and mark work complete."],
            ["Customers", "Check warranty, raise requests and track progress from any device."],
          ].map(([t, d]) => (
            <div key={t} className="card p-5"><h3 className="font-semibold text-navy">{t}</h3><p className="text-sm text-slate-500 mt-1.5">{d}</p></div>
          ))}
        </div>
      </Section>
    </PublicLayout>
  );
}

export function Industries() {
  return (
    <PublicLayout>
      <Section title="Industries" sub="Built for businesses that sell physical products with a warranty.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {["Solar equipment", "Water purifiers", "Industrial machinery", "Agricultural equipment", "Electrical products", "Commercial equipment"].map((t) => (
            <div key={t} className="card p-5 flex items-center gap-3"><Building2 size={18} className="text-teal" /><span className="font-medium text-navy">{t}</span></div>
          ))}
        </div>
      </Section>
    </PublicLayout>
  );
}

export function Pricing() {
  const plans = [
    ["Starter", "₹99", "₹990", "2 users", "50 requests / month", ["Products & serial registry", "Warranty policies", "Service requests", "Customer portal"]],
    ["Growth", "₹199", "₹1,990", "5 users", "200 requests / month", ["Everything in Starter", "Warranty claims", "Dealer & technician portals", "Analytics & CSV export"]],
    ["Business", "₹399", "₹3,990", "15 users", "1,000 requests / month", ["Everything in Growth", "Service centre management", "Audit log export", "Priority support"]],
  ];
  return (
    <PublicLayout>
      <Section title="Pricing" sub="Simple plans. Billing is simulated in this build — no payment details are collected.">
        <div className="grid md:grid-cols-3 gap-4">
          {plans.map(([n, m, a, u, r, feats], i) => (
            <div key={n as string} className={`card p-6 ${i === 1 ? "ring-2 ring-teal" : ""}`}>
              {i === 1 && <span className="badge bg-teal text-white mb-2">Most popular</span>}
              <h3 className="font-bold text-navy text-lg">{n as string}</h3>
              <div className="text-3xl font-bold text-navy mt-2">{m as string}<span className="text-sm font-normal text-slate-500">/month</span></div>
              <div className="text-xs text-slate-500 mt-1">{a as string}/year · {u as string} · {r as string}</div>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                {(feats as string[]).map((f) => <li key={f} className="flex gap-2"><CheckCircle2 size={15} className="text-teal shrink-0 mt-0.5" />{f}</li>)}
              </ul>
              <Link to="/register" className={`${i === 1 ? "btn-primary" : "btn-ghost"} w-full mt-5`}>Choose {n as string}</Link>
            </div>
          ))}
        </div>
      </Section>
    </PublicLayout>
  );
}

export function About() {
  return (
    <PublicLayout>
      <Section title="About AftercareOS" sub="Open-source after-sales service and warranty management for manufacturers and distributors.">
        <div className="card p-6 max-w-3xl space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>AftercareOS replaces spreadsheets, WhatsApp follow-ups and paper job cards with one platform: product registration → warranty entitlement → service requests → warranty claims → dealer and service-centre coordination → technician repair tracking → customer notifications → analytics.</p>
          <p>It is built as a modular monolith with Django REST Framework, PostgreSQL and React. Every organization is isolated at the query level, and every role has its own dashboard and permissions.</p>
          <p>The project is MIT licensed and designed to run with zero paid dependencies. Subscription billing is simulated; organisation UPI collections are recorded only when a connected payment provider or a matched settlement report confirms them.</p>
          <p className="text-slate-500">Engineered by Gaurav Bachhav.</p>
        </div>
      </Section>
    </PublicLayout>
  );
}

export function Docs() {
  return (
    <PublicLayout>
      <Section title="Documentation" sub="Everything you need to run AftercareOS locally or deploy it.">
        <div className="grid md:grid-cols-2 gap-4">
          {[
            ["Getting started", "Clone the repo, install backend and frontend dependencies, configure .env, run migrations and seed demo data."],
            ["Installation guide", "Backend: Python 3.11+, pip install -r requirements.txt. Frontend: Node 20+, npm install && npm run build."],
            ["Configuration", "Environment variables: DJANGO_SECRET_KEY, DJANGO_DEBUG, DJANGO_ALLOWED_HOSTS, POSTGRES_*, CORS_ALLOWED_ORIGINS."],
            ["First steps", "Sign in as owner@aquapure.example / Demo@12345, add products, create a warranty policy and raise a service request."],
            ["API reference", "REST endpoints under /api/ with JWT auth. See docs/API.md in the repository."],
            ["Deployment", "Render blueprint in render.yaml: gunicorn, WhiteNoise static files, PostgreSQL and environment variables."],
          ].map(([t, d]) => (
            <div key={t} className="card p-5"><h3 className="font-semibold text-navy">{t}</h3><p className="text-sm text-slate-500 mt-1.5">{d}</p></div>
          ))}
        </div>
        <div className="mt-6 card p-5">
          <h3 className="font-semibold text-navy mb-2">Quick start</h3>
          <pre className="text-xs bg-navy text-slate-200 rounded-lg p-4 overflow-x-auto">{`cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver

cd ../frontend
npm install && npm run build`}</pre>
        </div>
      </Section>
    </PublicLayout>
  );
}

export function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <PublicLayout>
      <Section title="Contact" sub="Questions about AftercareOS? Open an issue on GitHub or use the details below.">
        <div className="grid md:grid-cols-2 gap-4 max-w-3xl">
          <div className="card p-5 space-y-3 text-sm text-slate-600">
            <div className="flex items-center gap-2"><Mail size={16} className="text-teal" /> hello@aftercareos.example</div>
            <div className="flex items-center gap-2"><Globe2 size={16} className="text-teal" /> github.com/gauravbachhav3486-web/aftercareos</div>
            <div className="flex items-center gap-2"><MapPin size={16} className="text-teal" /> India</div>
          </div>
          <form className="card p-5 space-y-3" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <div><label className="label">Name</label><input className="input" required /></div>
            <div><label className="label">Email</label><input className="input" type="email" required /></div>
            <div><label className="label">Message</label><textarea className="input" rows={3} required /></div>
            <button className="btn-primary w-full">Send message</button>
            {sent && <p className="text-xs text-teal">This form is a demo — no message was sent. Please use GitHub issues or email.</p>}
          </form>
        </div>
      </Section>
    </PublicLayout>
  );
}

export function Privacy() {
  return (
    <PublicLayout>
      <Section title="Privacy Policy">
        <div className="card p-6 max-w-3xl text-sm text-slate-600 space-y-3 leading-relaxed">
          <p>AftercareOS is self-hosted software. The organization running it controls the data stored in its database.</p>
          <p>We collect only the information needed to operate the service: account details, product serial numbers, customer contact details and service records entered by the organization.</p>
          <p>Demo data shipped with the project is synthetic. No real customer information is included in the repository.</p>
          <p>Secrets and credentials are provided through environment variables and are never stored in source code.</p>
        </div>
      </Section>
    </PublicLayout>
  );
}

export function Terms() {
  return (
    <PublicLayout>
      <Section title="Terms of Service">
        <div className="card p-6 max-w-3xl text-sm text-slate-600 space-y-3 leading-relaxed">
          <p>AftercareOS is provided under the MIT License, without warranty of any kind.</p>
          <p>Subscription plans and invoices shown in the application are simulated for demonstration and do not constitute a payment obligation.</p>
          <p>Organizations are responsible for the accuracy of the data they enter and for managing access for their users.</p>
        </div>
      </Section>
    </PublicLayout>
  );
}
