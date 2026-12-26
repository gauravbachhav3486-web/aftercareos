import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShieldCheck, ClipboardList, FileCheck2, Wrench, Store, Building2, Users,
  BarChart3, Bell, Settings, CreditCard, LogOut, Menu, X, UserCircle2, ScrollText, Globe, BookOpen, IndianRupee, HelpCircle,
} from "lucide-react";
import { api, clearToken } from "../api";
import type { Me } from "../types";
import Logo from "./Logo";
import Onboarding from "./Onboarding";

type Item = { to: string; label: string; icon: any };

const NAV: Record<string, Item[]> = {
  org_owner: [
    { to: "/app", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/products", label: "Products", icon: Package },
    { to: "/app/customers", label: "Customers", icon: Users },
    { to: "/app/warranty", label: "Warranty", icon: ShieldCheck },
    { to: "/app/requests", label: "Service Requests", icon: ClipboardList },
    { to: "/app/claims", label: "Warranty Claims", icon: FileCheck2 },
    { to: "/app/repairs", label: "Repairs", icon: Wrench },
    { to: "/app/network", label: "Dealers & Centres", icon: Store },
    { to: "/app/technicians", label: "Technicians", icon: Building2 },
    { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/billing", label: "Billing", icon: CreditCard },
    { to: "/app/payments", label: "Payments & Audit", icon: IndianRupee },
    { to: "/app/settings", label: "Settings", icon: Settings },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
  org_admin: [
    { to: "/app", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/products", label: "Products", icon: Package },
    { to: "/app/customers", label: "Customers", icon: Users },
    { to: "/app/warranty", label: "Warranty", icon: ShieldCheck },
    { to: "/app/requests", label: "Service Requests", icon: ClipboardList },
    { to: "/app/claims", label: "Warranty Claims", icon: FileCheck2 },
    { to: "/app/repairs", label: "Repairs", icon: Wrench },
    { to: "/app/network", label: "Dealers & Centres", icon: Store },
    { to: "/app/technicians", label: "Technicians", icon: Building2 },
    { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/billing", label: "Billing", icon: CreditCard },
    { to: "/app/payments", label: "Payments & Audit", icon: IndianRupee },
    { to: "/app/settings", label: "Settings", icon: Settings },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
  finance_manager: [
    { to: "/app", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/payments", label: "Payments & Audit", icon: IndianRupee },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
  auditor: [
    { to: "/app", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/payments", label: "Payments & Audit", icon: IndianRupee },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
  service_manager: [
    { to: "/app", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/requests", label: "Service Requests", icon: ClipboardList },
    { to: "/app/claims", label: "Warranty Claims", icon: FileCheck2 },
    { to: "/app/repairs", label: "Repairs", icon: Wrench },
    { to: "/app/network", label: "Dealers & Centres", icon: Store },
    { to: "/app/technicians", label: "Technicians", icon: Building2 },
    { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
  dealer: [
    { to: "/app", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/requests", label: "My Requests", icon: ClipboardList },
    { to: "/app/claims", label: "My Claims", icon: FileCheck2 },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
  technician: [
    { to: "/app", label: "My Jobs", icon: LayoutDashboard },
    { to: "/app/requests", label: "Assigned Requests", icon: ClipboardList },
    { to: "/app/repairs", label: "My Repairs", icon: Wrench },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
  customer: [
    { to: "/app", label: "My Dashboard", icon: LayoutDashboard },
    { to: "/app/my-products", label: "My Products", icon: Package },
    { to: "/app/requests", label: "My Requests", icon: ClipboardList },
    { to: "/app/repairs", label: "Repair Progress", icon: Wrench },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/profile", label: "Profile", icon: UserCircle2 },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
  super_admin: [
    { to: "/app", label: "Platform Overview", icon: LayoutDashboard },
    { to: "/app/organizations", label: "Organizations", icon: Building2 },
    { to: "/app/platform-users", label: "User Accounts", icon: Users },
    { to: "/app/audit", label: "Audit Logs", icon: ScrollText },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
    { to: "/app/help", label: "Help & Documentation", icon: BookOpen },
  ],
};

const PAGE_HELP: Record<string, { title: string; text: string; slug: string }> = {
  "/app": { title: "Dashboard", text: "Your central overview of the activities and information available to your account. Numbers come from live database records.", slug: "dashboard-org" },
  "/app/products": { title: "Products", text: "Your product catalogue: categories, models and serial numbers. Duplicate serials are rejected per organisation.", slug: "feature-products" },
  "/app/customers": { title: "Customers", text: "Customer records with contact details and service history.", slug: "feature-customers" },
  "/app/warranty": { title: "Warranty", text: "Warranty policies and registrations. Eligibility is calculated by the backend from the policy rules.", slug: "feature-warranty" },
  "/app/requests": { title: "Service Requests", text: "Raise, triage, assign and track service requests through their status workflow.", slug: "feature-requests" },
  "/app/claims": { title: "Warranty Claims", text: "Review claims with rule-based eligibility and record an approve or reject decision with a reason.", slug: "feature-claims" },
  "/app/repairs": { title: "Repairs", text: "Diagnosis, repair notes, parts used and completion tracking for assigned work.", slug: "feature-repairs" },
  "/app/network": { title: "Dealers & Centres", text: "The dealer and service-centre network behind every request.", slug: "feature-network" },
  "/app/technicians": { title: "Technicians", text: "Technician records, skills and service-centre assignment.", slug: "feature-network" },
  "/app/analytics": { title: "Analytics", text: "Live counts, trends and breakdowns from your organisation's records, with date filters and CSV export.", slug: "reports-analytics" },
  "/app/notifications": { title: "Notifications", text: "In-app notifications and your delivery preferences.", slug: "feature-notifications" },
  "/app/billing": { title: "Billing", text: "Subscription plan and invoices. Billing is simulated in this build — no payment gateway is connected.", slug: "feature-billing" },
  "/app/payments": { title: "Payments & Audit", text: "Collect UPI payments into your own account and review only provider-verified transactions, receipts and audit logs.", slug: "payments-overview" },
  "/app/settings": { title: "Settings", text: "Organisation profile, team invitations, roles and the audit log.", slug: "settings-security" },
  "/app/help": { title: "Learn AftercareOS", text: "The complete in-app user manual, filtered to your role, with search and categories.", slug: "what-is-aftercareos" },
  "/app/profile": { title: "Profile", text: "Update your personal details and password.", slug: "account-profile" },
  "/app/organizations": { title: "Organizations", text: "Platform-wide list of tenant organisations and their subscription status.", slug: "feature-platform-admin" },
  "/app/platform-users": { title: "User Accounts", text: "Activate or deactivate user accounts across organisations.", slug: "feature-platform-admin" },
  "/app/audit": { title: "Audit Logs", text: "Review recorded system activities and relevant event details.", slug: "feature-platform-admin" },
  "/app/my-products": { title: "My Products", text: "Register a serial number and see your warranty status.", slug: "feature-portal" },
};

const ROLE_LABEL: Record<string, string> = {
  super_admin: "Platform Super Admin", org_owner: "Organization Owner", org_admin: "Organization Admin",
  service_manager: "Service Manager", dealer: "Dealer", technician: "Technician", customer: "Customer",
  finance_manager: "Finance Manager", auditor: "Auditor",
};

export default function Shell({ me, children }: { me: Me; children: React.ReactNode }) {
  const nav = useNavigate();
  const items = NAV[me.role] || NAV.customer;
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const loc = useLocation();
  const pageHelp = PAGE_HELP[loc.pathname];

  useEffect(() => {
    api("/notifications/unread_count/").then((r) => setUnread(r.count || 0)).catch(() => {});
  }, [me.id]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-4 py-5">
        <Link to="/app" onClick={() => setOpen(false)}><Logo dark tagline /></Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 pb-4 space-y-0.5">
        {items.map((i) => {
          const Icon = i.icon;
          return (
            <NavLink key={i.to} to={i.to} end={i.to === "/app"} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition ${isActive ? "bg-teal text-white shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <Icon size={16} strokeWidth={2} />
              <span className="flex-1">{i.label}</span>
              {i.label === "Notifications" && unread > 0 && (
                <span className="rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white leading-4">{unread}</span>
              )}
            </NavLink>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4 text-xs">
        <div className="font-semibold text-white truncate">{me.first_name || me.email}</div>
        <div className="text-slate-400 truncate">{ROLE_LABEL[me.role] || me.role}</div>
        <div className="text-slate-500 truncate">{me.organization_name || "Platform"}</div>
        <button className="mt-3 inline-flex items-center gap-1.5 text-teal hover:text-white" onClick={() => { clearToken(); nav("/login"); }}>
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:block w-60 shrink-0 bg-navy sticky top-0 h-screen">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-navy">{sidebar}</aside>
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 px-4 md:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-navy" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
            <span className="text-sm text-slate-500 hidden sm:block">{me.organization_name || "AftercareOS Platform"}</span>
          </div>
          <div className="flex items-center gap-3">
            {pageHelp && (
              <div className="relative">
                <button className="text-slate-500 hover:text-navy" onClick={() => setHelpOpen(!helpOpen)} aria-label="Help for this page" title="What is this page?"><HelpCircle size={19} /></button>
                {helpOpen && (
                  <div className="absolute right-0 mt-2 w-72 card p-4 z-50 text-sm shadow-lg">
                    <div className="font-semibold text-navy">{pageHelp.title}</div>
                    <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{pageHelp.text}</p>
                    <Link to={`/app/help?article=${pageHelp.slug}`} className="link text-xs inline-block mt-2" onClick={() => setHelpOpen(false)}>Read the full guide \u2192</Link>
                  </div>
                )}
              </div>
            )}
            <Link to="/app/notifications" className="relative text-slate-500 hover:text-navy" aria-label="Notifications">
              <Bell size={19} />
              {unread > 0 && <span className="absolute -top-1.5 -right-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold px-1 leading-4">{unread}</span>}
            </Link>
            <div className="hidden sm:block text-right leading-tight">
              <div className="text-sm font-semibold text-navy">{me.first_name || me.email}</div>
              <div className="text-[11px] text-slate-500">{ROLE_LABEL[me.role] || me.role}</div>
            </div>
            <div className="h-8 w-8 rounded-full bg-navy text-white grid place-items-center text-xs font-bold">
              {(me.first_name || me.email).slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 max-w-[1400px] w-full mx-auto">
          {children}
          <Onboarding me={me} />
          <footer className="mt-10 pt-4 border-t border-slate-200 text-xs text-slate-400 flex flex-wrap justify-between gap-2">
            <span>AftercareOS — Engineered by Gaurav Bachhav</span>
            <Link to="/" className="inline-flex items-center gap-1 hover:text-teal"><Globe size={12} /> Public website</Link>
          </footer>
        </main>
      </div>
    </div>
  );
}
