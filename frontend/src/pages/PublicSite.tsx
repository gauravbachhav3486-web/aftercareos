import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ShieldCheck, ClipboardList, Wrench, Store, BarChart3, Bell, CheckCircle2, ArrowRight, Menu, X,
  Package, Users, Building2, FileCheck2, Lock, Smartphone, Globe2, Mail, MapPin, IndianRupee,
  Search, UserCog, Headphones, Sparkles, PlayCircle, ChevronRight, Layers, Activity,
} from "lucide-react";
import Logo from "../components/Logo";
import HeroScene from "../components/HeroScene";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/features", label: "Features" },
  { to: "/solutions", label: "Solutions" },
  { to: "/industries", label: "Industries" },
  { to: "/pricing", label: "Pricing" },
  { to: "/docs", label: "Documentation" },
  { to: "/about", label: "About" },
];

function PublicLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [loc.pathname]);
  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#17243A]">
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#E3E9F5]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="AftercareOS home"><Logo /></Link>
          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${loc.pathname === n.to ? "text-[#4169E1] bg-[#4169E1]/8" : "text-[#64748B] hover:text-[#17243A] hover:bg-[#F1F5FF]"}`}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="hidden lg:flex items-center gap-2">
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">Get Started</Link>
          </div>
          <button className="lg:hidden text-[#17243A] p-2" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="lg:hidden border-t border-[#E3E9F5] bg-white px-4 py-3 space-y-1">
            {NAV.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm text-[#334155] hover:bg-[#F1F5FF]">{n.label}</Link>)}
            <Link to="/portal" onClick={() => setOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm text-[#334155] hover:bg-[#F1F5FF]">Customer portal</Link>
            <div className="flex gap-2 pt-2"><Link to="/login" className="btn-ghost flex-1">Sign in</Link><Link to="/register" className="btn-primary flex-1">Get Started</Link></div>
          </div>
        )}
      </header>
      {children}
      <footer className="bg-[#17243A] text-slate-300 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8 text-sm">
          <div>
            <Logo dark />
            <p className="mt-3 text-slate-400 text-xs leading-relaxed">Manage Every Warranty. Simplify Every Service. One platform for product warranties, service requests, repairs, dealers and after-sales operations.</p>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Product</div>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/features" className="hover:text-[#6C8FFF]">Features</Link></li>
              <li><Link to="/solutions" className="hover:text-[#6C8FFF]">Solutions</Link></li>
              <li><Link to="/industries" className="hover:text-[#6C8FFF]">Industries</Link></li>
              <li><Link to="/pricing" className="hover:text-[#6C8FFF]">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Resources</div>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/docs" className="hover:text-[#6C8FFF]">Documentation</Link></li>
              <li><Link to="/about" className="hover:text-[#6C8FFF]">About</Link></li>
              <li><Link to="/contact" className="hover:text-[#6C8FFF]">Contact</Link></li>
              <li><Link to="/portal" className="hover:text-[#6C8FFF]">Customer portal</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white mb-3">Legal</div>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/privacy" className="hover:text-[#6C8FFF]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#6C8FFF]">Terms of Service</Link></li>
              <li><a href="https://github.com/gauravbachhav3486-web/aftercareos" className="hover:text-[#6C8FFF]" target="_blank" rel="noreferrer">GitHub (MIT)</a></li>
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

/** Scroll-reveal wrapper — respects prefers-reduced-motion via CSS. */
function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    // Safety net: never leave content hidden if the observer does not fire.
    const t = window.setTimeout(() => setShown(true), 1500);
    return () => { io.disconnect(); window.clearTimeout(t); };
  }, []);
  return (
    <div ref={ref} className={`reveal ${shown ? "is-visible" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function Section({ title, sub, children, id }: { title: string; sub?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="max-w-6xl mx-auto px-4 py-16 md:py-20">
      <Reveal>
        <h2 className="text-2xl md:text-[34px] font-bold text-[#17243A] tracking-tight leading-tight">{title}</h2>
        {sub && <p className="text-[#64748B] mt-3 max-w-2xl text-[15px] leading-relaxed">{sub}</p>}
      </Reveal>
      <div className="mt-10">{children}</div>
    </section>
  );
}

const FEATURE_GROUPS = [
  {
    group: "Product Management",
    icon: Package,
    blurb: "Know exactly what you sold, to whom, and what cover it carries.",
    items: [
      { icon: Package, title: "Product & serial registry", text: "Catalogue models, register serial numbers, prevent duplicates per organization, and track ownership history.", example: "A water-purifier dealer registers 200 serials in one sitting; each serial is unique inside the company." },
      { icon: ShieldCheck, title: "Warranty engine", text: "Configurable policies with component-level rules. Entitlement is computed by backend logic, never editable in the UI.", example: "A 2-year unit warranty with a 6-month motor rule — the motor claim is rejected after 6 months automatically." },
      { icon: FileCheck2, title: "Warranty claims", text: "Rule-based eligibility, human approval or rejection with reason, and a complete decision history.", example: "A customer claim is checked against the policy, then approved by the service manager with a note." },
    ],
  },
  {
    group: "Service Operations",
    icon: Wrench,
    blurb: "From the first complaint to a signed-off repair, on one timeline.",
    items: [
      { icon: ClipboardList, title: "Service requests", text: "Full lifecycle from New to Closed with a timestamped timeline, priority, attachments and assignment.", example: "A customer raises a request from the portal; the manager assigns it to a technician the same day." },
      { icon: Wrench, title: "Repair management", text: "Diagnosis, repair notes, parts used, replacement details, completion and customer confirmation.", example: "The technician logs the diagnosis and parts, marks it complete, and the customer confirms." },
      { icon: Store, title: "Dealer & service network", text: "Dealers, service centres and technicians with scoped access to only their own work.", example: "A dealer sees only their own registrations and requests — never another dealer's." },
    ],
  },
  {
    group: "Business Intelligence",
    icon: BarChart3,
    blurb: "See where time and money go, and keep every record accountable.",
    items: [
      { icon: BarChart3, title: "Analytics & reports", text: "Live database metrics, trends, technician workload, dealer performance and CSV export.", example: "The owner exports a monthly request report as CSV straight from live data." },
      { icon: Bell, title: "Notifications", text: "In-app notifications with read/unread state and per-user preferences. Email is optional.", example: "A technician gets an in-app alert the moment a job is assigned." },
      { icon: Lock, title: "Multi-tenant security", text: "Every record is organization-scoped on the backend. Cross-tenant access returns 404.", example: "Two companies on the same server can never see each other's products or customers." },
    ],
  },
  {
    group: "Payments & Audit",
    icon: IndianRupee,
    blurb: "Collect directly into your own account — only verified money is recorded.",
    items: [
      { icon: IndianRupee, title: "Organisation UPI payments", text: "Add your own PhonePe, Google Pay or UPI QR codes. Customers pay you directly; AftercareOS takes no commission.", example: "A service centre shows its own QR at the counter; the payment lands in its own bank account." },
      { icon: CheckCircle2, title: "Verified transaction history", text: "Only payments confirmed by a connected provider webhook or a matched settlement report appear in history, receipts and reports.", example: "A Razorpay webhook confirms a payment; the transaction appears with UTR, amount and timestamp." },
      { icon: Activity, title: "Financial audit trail", text: "Hash-chained audit events for verification, configuration changes, receipts and exports.", example: "An auditor reviews who changed a QR code and when." },
    ],
  },
];

const ROLES = [
  { name: "Organization Owner", icon: Building2, resp: "Runs the business on AftercareOS.", caps: "Full overview, billing, team, settings, payments", tasks: "Invite team, set warranty policies, review analytics" },
  { name: "Organization Admin", icon: UserCog, resp: "Day-to-day administration.", caps: "Team, settings, audit, all operational modules", tasks: "Manage users, update settings, check audit logs" },
  { name: "Service Manager", icon: ClipboardList, resp: "Owns service delivery.", caps: "Requests, claims, repairs, technicians, network", tasks: "Triage requests, approve claims, assign technicians" },
  { name: "Dealer", icon: Store, resp: "Sells and registers products.", caps: "Own registrations, customer requests, claims", tasks: "Register a sale, raise a request for a customer" },
  { name: "Technician", icon: Wrench, resp: "Fixes the product.", caps: "Assigned jobs and repair updates only", tasks: "Log diagnosis, parts used, mark repair complete" },
  { name: "Customer", icon: Users, resp: "Owns the product.", caps: "My products, warranty status, my requests", tasks: "Check warranty, raise a request, track progress" },
  { name: "Finance Manager", icon: IndianRupee, resp: "Reconciles money.", caps: "Verified payments, reconciliation, receipts, exports", tasks: "Import settlement report, generate receipts" },
  { name: "Auditor", icon: Search, resp: "Independent check.", caps: "Read-only verified transactions and audit logs", tasks: "Review evidence, export authorised reports" },
  { name: "Super Admin", icon: Globe2, resp: "Runs the platform.", caps: "Organizations, platform users, audit logs", tasks: "Onboard an organization, review platform activity" },
];

const WORKFLOW = [
  { n: "01", title: "Register product", text: "Add product details and serial numbers — by the organisation, dealer or customer.", icon: Package },
  { n: "02", title: "Verify warranty", text: "Configured warranty policies and component rules compute entitlement automatically.", icon: ShieldCheck },
  { n: "03", title: "Serve the customer", text: "Handle service requests, assign technicians and track every step on a timeline.", icon: Headphones },
  { n: "04", title: "Resolve & improve", text: "Track repairs, claims and operational performance from live data.", icon: BarChart3 },
];

export function Home() {
  return (
    <PublicLayout>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#E3E9F5] bg-gradient-to-b from-[#EEF3FF] via-[#F6F8FC] to-[#F6F8FC]">
        <div className="absolute -top-32 -right-24 h-[420px] w-[420px] rounded-full bg-[#6C8FFF]/20 blur-3xl pointer-events-none" />
        <div className="absolute top-40 -left-24 h-[320px] w-[320px] rounded-full bg-[#4169E1]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 py-14 md:py-20 grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-8 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DCE5F8] text-[#4169E1] text-xs font-semibold px-3 py-1.5 shadow-sm">
              <Sparkles size={13} /> After-sales service & warranty OS
            </span>
            <h1 className="mt-5 text-[38px] md:text-[54px] font-bold tracking-tight text-[#17243A] leading-[1.06]">
              Manage Every Warranty.<br /><span className="text-[#4169E1]">Simplify Every Service.</span>
            </h1>
            <p className="mt-5 text-[17px] md:text-lg text-[#475569] max-w-xl leading-relaxed">
              AftercareOS brings product warranties, customer service requests, repairs, dealers, and after-sales operations into one connected platform.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary px-5 py-2.5 text-[15px] shadow-[0_8px_20px_-8px_rgba(65,105,225,0.7)]">Get Started <ArrowRight size={16} /></Link>
              <a href="#how-it-works" className="btn-ghost px-5 py-2.5 text-[15px]"><PlayCircle size={16} /> Explore How It Works</a>
            </div>
            <div className="mt-4">
              <Link to="/portal" className="inline-flex items-center gap-1.5 text-sm text-[#4169E1] hover:underline">
                <Smartphone size={14} /> Customer portal — check warranty or track a request without an account <ChevronRight size={14} />
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#4169E1]" /> Open source (MIT)</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#4169E1]" /> Self-hosted on your own infrastructure</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#4169E1]" /> 9 role-based access levels</span>
            </div>
          </div>
          <div className="relative">
            <HeroScene />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <Section id="features" title="Everything After the Sale, in One System" sub="Four connected areas — product records, service operations, business intelligence and verified payments. Every card below is a feature that exists in the application today.">
        <div className="space-y-10">
          {FEATURE_GROUPS.map((g, gi) => (
            <Reveal key={g.group} delay={gi * 60}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[#4169E1] text-white grid place-items-center shadow-[0_8px_18px_-8px_rgba(65,105,225,0.8)]"><g.icon size={19} /></div>
                <div>
                  <h3 className="font-bold text-[#17243A] text-lg leading-tight">{g.group}</h3>
                  <p className="text-xs text-[#64748B]">{g.blurb}</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {g.items.map((f) => (
                  <div key={f.title} className="group card p-5 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-20px_rgba(23,36,58,0.35)] transition-all duration-300">
                    <div className="h-9 w-9 rounded-lg bg-[#EEF3FF] text-[#4169E1] grid place-items-center group-hover:bg-[#4169E1] group-hover:text-white transition-colors"><f.icon size={18} /></div>
                    <h4 className="font-semibold text-[#17243A] mt-3">{f.title}</h4>
                    <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{f.text}</p>
                    <p className="mt-3 text-xs text-[#475569] bg-[#F6F8FC] border border-[#E3E9F5] rounded-lg px-3 py-2 leading-relaxed"><span className="font-semibold text-[#4169E1]">Example: </span>{f.example}</p>
                    <Link to="/features" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#4169E1] hover:gap-2 transition-all">Learn more <ArrowRight size={13} /></Link>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* WORKFLOW */}
      <section id="how-it-works" className="bg-white border-y border-[#E3E9F5]">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-20">
          <Reveal>
            <h2 className="text-2xl md:text-[34px] font-bold text-[#17243A] tracking-tight">How AftercareOS Works</h2>
            <p className="text-[#64748B] mt-3 max-w-2xl text-[15px]">One connected workflow across every role — from the serial number on the box to the signed-off repair.</p>
          </Reveal>
          <div className="mt-12 relative">
            <div className="hidden lg:block absolute top-[46px] left-[8%] right-[8%] h-[2px] bg-gradient-to-r from-[#DCE5F8] via-[#6C8FFF] to-[#DCE5F8]" />
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 relative">
              {WORKFLOW.map((w, i) => (
                <Reveal key={w.n} delay={i * 90}>
                  <div className="relative text-center lg:px-2">
                    <div className="mx-auto h-[92px] w-[92px] rounded-2xl bg-white border border-[#DCE5F8] shadow-[0_18px_40px_-24px_rgba(23,36,58,0.45)] grid place-items-center relative z-10">
                      <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-[#4169E1] to-[#6C8FFF] text-white grid place-items-center"><w.icon size={24} /></div>
                      <span className="absolute -top-2 -right-2 h-7 w-7 rounded-full bg-[#17243A] text-white text-[11px] font-bold grid place-items-center">{w.n}</span>
                    </div>
                    <h3 className="font-semibold text-[#17243A] mt-4">{w.title}</h3>
                    <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed max-w-[240px] mx-auto">{w.text}</p>
                    {i < WORKFLOW.length - 1 && (
                      <ArrowRight size={18} className="lg:hidden mx-auto mt-3 text-[#6C8FFF]" />
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ROLES */}
      <Section title="Built for Every Role" sub="Each role gets its own dashboard, navigation and backend-enforced permissions. These are the nine roles that exist in the application.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROLES.map((r, i) => (
            <Reveal key={r.name} delay={i * 40}>
              <div className="card p-5 h-full hover:border-[#B9C8E8] hover:shadow-[0_16px_36px_-22px_rgba(23,36,58,0.35)] transition-all">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#EEF3FF] text-[#4169E1] grid place-items-center"><r.icon size={19} /></div>
                  <div>
                    <h3 className="font-semibold text-[#17243A] text-[15px] leading-tight">{r.name}</h3>
                    <p className="text-xs text-[#64748B]">{r.resp}</p>
                  </div>
                </div>
                <dl className="mt-4 space-y-2 text-xs">
                  <div><dt className="font-semibold text-[#17243A] uppercase tracking-wide text-[10px]">Dashboard</dt><dd className="text-[#64748B] mt-0.5">{r.caps}</dd></div>
                  <div><dt className="font-semibold text-[#17243A] uppercase tracking-wide text-[10px]">Typical tasks</dt><dd className="text-[#64748B] mt-0.5">{r.tasks}</dd></div>
                </dl>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* PRODUCT PREVIEW */}
      <section className="bg-white border-y border-[#E3E9F5]">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-20">
          <Reveal>
            <h2 className="text-2xl md:text-[34px] font-bold text-[#17243A] tracking-tight">Inside the dashboard</h2>
            <p className="text-[#64748B] mt-3 max-w-2xl text-[15px]">A preview of the real interface — the same layout, navigation and modules you get after signing in. Numbers shown here are illustrative, not live data.</p>
          </Reveal>
          <Reveal delay={80}>
            <div className="mt-10 rounded-2xl border border-[#DCE5F8] bg-[#F6F8FC] p-3 md:p-5 shadow-[0_30px_60px_-40px_rgba(23,36,58,0.5)]">
              <div className="rounded-xl overflow-hidden border border-[#DCE5F8] bg-white">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-[#17243A]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-3 text-[11px] text-slate-400">aftercareos.onrender.com/app</span>
                </div>
                <div className="grid md:grid-cols-[190px_1fr]">
                  <div className="hidden md:block bg-[#17243A] p-3 space-y-1">
                    {["Dashboard", "Products", "Customers", "Warranty", "Service Requests", "Warranty Claims", "Repairs", "Dealers & Centres", "Analytics", "Payments & Audit", "Settings"].map((l, i) => (
                      <div key={l} className={`rounded-lg px-2.5 py-1.5 text-[11px] ${i === 0 ? "bg-[#4169E1] text-white font-semibold" : "text-slate-400"}`}>{l}</div>
                    ))}
                  </div>
                  <div className="p-4 md:p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[15px] font-bold text-[#17243A]">Welcome back</div>
                        <div className="text-[11px] text-[#64748B]">Your organization · live numbers from your database</div>
                      </div>
                      <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#EEF3FF] text-[#4169E1] text-[10px] font-semibold px-2.5 py-1"><Layers size={11} /> Organization dashboard</span>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
                      {[["Total products", "Package"], ["Registered customers", "Users"], ["Active warranties", "ShieldCheck"], ["Service requests", "ClipboardList"]].map(([l]) => (
                        <div key={l} className="rounded-xl border border-[#E3E9F5] bg-[#F6F8FC] p-3">
                          <div className="text-[10px] uppercase tracking-wider text-[#64748B]">{l}</div>
                          <div className="mt-2 h-2.5 w-1/2 rounded bg-[#C6D4F0]" />
                          <div className="mt-1.5 h-2 w-1/3 rounded bg-[#E3E9F5]" />
                        </div>
                      ))}
                    </div>
                    <div className="grid lg:grid-cols-3 gap-3 mt-3">
                      <div className="lg:col-span-2 rounded-xl border border-[#E3E9F5] p-3">
                        <div className="text-[11px] font-semibold text-[#17243A] mb-2">Service overview · last 6 months</div>
                        <div className="flex items-end gap-1.5 h-24">
                          {[35, 55, 40, 70, 60, 85, 65, 90, 75, 95, 70, 88].map((h, i) => <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-[#4169E1]/40 to-[#6C8FFF]" style={{ height: `${h}%` }} />)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[#E3E9F5] p-3">
                        <div className="text-[11px] font-semibold text-[#17243A] mb-2">Request status</div>
                        <div className="space-y-2">
                          {[["New", "w-2/3"], ["In progress", "w-1/2"], ["Closed", "w-1/3"]].map(([l, w]) => (
                            <div key={l} className="flex items-center gap-2 text-[10px] text-[#64748B]"><span className={`h-2 w-2 rounded-full bg-[#4169E1]`} />{l}<span className={`ml-auto h-1.5 ${w} rounded bg-[#E3E9F5]`} /></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRICING TEASER */}
      <Section title="Simple, transparent pricing" sub="Simulated billing in this open-source build — no payment gateway is connected for subscriptions.">
        <div className="grid md:grid-cols-3 gap-4">
          {[["Starter", "₹99", "2 users · 50 requests/mo"], ["Growth", "₹199", "5 users · 200 requests/mo"], ["Business", "₹399", "15 users · 1,000 requests/mo"]].map(([n, p, d], i) => (
            <Reveal key={n} delay={i * 60}>
              <div className={`card p-6 h-full ${i === 1 ? "ring-2 ring-[#4169E1]" : ""}`}>
                {i === 1 && <span className="badge bg-[#4169E1] text-white mb-2">Most popular</span>}
                <h3 className="font-bold text-[#17243A]">{n}</h3>
                <div className="text-3xl font-bold text-[#17243A] mt-2">{p}<span className="text-sm font-normal text-[#64748B]">/month</span></div>
                <p className="text-sm text-[#64748B] mt-2">{d}</p>
                <Link to="/register" className="btn-primary w-full mt-5">Get started</Link>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-4 text-center"><Link to="/pricing" className="link text-sm">Compare all plans →</Link></div>
      </Section>

      {/* FAQ */}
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
              <summary className="font-medium text-[#17243A] cursor-pointer list-none flex justify-between items-center">{q}<span className="text-[#4169E1] group-open:rotate-45 transition">+</span></summary>
              <p className="text-sm text-[#64748B] mt-2 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="bg-[#17243A] text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl md:text-[34px] font-bold tracking-tight">Ready to modernise your after-sales?</h2>
          <p className="text-slate-300 mt-3">Create an organization in under a minute. No credit card required.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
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
        <div className="space-y-10">
          {FEATURE_GROUPS.map((g) => (
            <div key={g.group}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[#4169E1] text-white grid place-items-center"><g.icon size={19} /></div>
                <div><h3 className="font-bold text-[#17243A] text-lg">{g.group}</h3><p className="text-xs text-[#64748B]">{g.blurb}</p></div>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {g.items.map((f) => (
                  <div key={f.title} className="card p-5">
                    <div className="h-9 w-9 rounded-lg bg-[#EEF3FF] text-[#4169E1] grid place-items-center"><f.icon size={18} /></div>
                    <h4 className="font-semibold text-[#17243A] mt-3">{f.title}</h4>
                    <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{f.text}</p>
                    <p className="mt-3 text-xs text-[#475569] bg-[#F6F8FC] border border-[#E3E9F5] rounded-lg px-3 py-2 leading-relaxed"><span className="font-semibold text-[#4169E1]">Example: </span>{f.example}</p>
                  </div>
                ))}
              </div>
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
            <div key={t} className="card p-5"><h3 className="font-semibold text-[#17243A]">{t}</h3><p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{d}</p></div>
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
            <div key={t} className="card p-5 flex items-center gap-3"><Building2 size={18} className="text-[#4169E1]" /><span className="font-medium text-[#17243A]">{t}</span></div>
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
            <div key={n as string} className={`card p-6 ${i === 1 ? "ring-2 ring-[#4169E1]" : ""}`}>
              {i === 1 && <span className="badge bg-[#4169E1] text-white mb-2">Most popular</span>}
              <h3 className="font-bold text-[#17243A] text-lg">{n as string}</h3>
              <div className="text-3xl font-bold text-[#17243A] mt-2">{m as string}<span className="text-sm font-normal text-[#64748B]">/month</span></div>
              <div className="text-xs text-[#64748B] mt-1">{a as string}/year · {u as string} · {r as string}</div>
              <ul className="mt-4 space-y-2 text-sm text-[#475569]">
                {(feats as string[]).map((f) => <li key={f} className="flex gap-2"><CheckCircle2 size={15} className="text-[#4169E1] shrink-0 mt-0.5" />{f}</li>)}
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
        <div className="card p-6 max-w-3xl space-y-4 text-sm text-[#475569] leading-relaxed">
          <p>AftercareOS replaces spreadsheets, WhatsApp follow-ups and paper job cards with one platform: product registration → warranty entitlement → service requests → warranty claims → dealer and service-centre coordination → technician repair tracking → customer notifications → analytics.</p>
          <p>It is built as a modular monolith with Django REST Framework, PostgreSQL and React. Every organization is isolated at the query level, and every role has its own dashboard and permissions.</p>
          <p>The project is MIT licensed and designed to run with zero paid dependencies. Subscription billing is simulated; organisation UPI collections are recorded only when a connected payment provider or a matched settlement report confirms them.</p>
          <p className="text-[#64748B]">Engineered by Gaurav Bachhav.</p>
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
            <div key={t} className="card p-5"><h3 className="font-semibold text-[#17243A]">{t}</h3><p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{d}</p></div>
          ))}
        </div>
        <div className="mt-6 card p-5">
          <h3 className="font-semibold text-[#17243A] mb-2">Quick start</h3>
          <pre className="text-xs bg-[#17243A] text-slate-200 rounded-lg p-4 overflow-x-auto">{`cd backend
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
          <div className="card p-5 space-y-3 text-sm text-[#475569]">
            <div className="flex items-center gap-2"><Mail size={16} className="text-[#4169E1]" /> hello@aftercareos.example</div>
            <div className="flex items-center gap-2"><Globe2 size={16} className="text-[#4169E1]" /> github.com/gauravbachhav3486-web/aftercareos</div>
            <div className="flex items-center gap-2"><MapPin size={16} className="text-[#4169E1]" /> India</div>
          </div>
          <form className="card p-5 space-y-3" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <div><label className="label">Name</label><input className="input" required /></div>
            <div><label className="label">Email</label><input className="input" type="email" required /></div>
            <div><label className="label">Message</label><textarea className="input" rows={3} required /></div>
            <button className="btn-primary w-full">Send message</button>
            {sent && <p className="text-xs text-[#4169E1]">This form is a demo — no message was sent. Please use GitHub issues or email.</p>}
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
        <div className="card p-6 max-w-3xl text-sm text-[#475569] space-y-3 leading-relaxed">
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
        <div className="card p-6 max-w-3xl text-sm text-[#475569] space-y-3 leading-relaxed">
          <p>AftercareOS is provided under the MIT License, without warranty of any kind.</p>
          <p>Subscription plans and invoices shown in the application are simulated for demonstration and do not constitute a payment obligation.</p>
          <p>Organizations are responsible for the accuracy of the data they enter and for managing access for their users.</p>
        </div>
      </Section>
    </PublicLayout>
  );
}
