import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShieldCheck, ClipboardList, FileCheck2, Wrench, Store, Building2, Users,
  BarChart3, Bell, Settings, CreditCard, LogOut, Menu, X, UserCircle2, ScrollText, Globe, BookOpen, IndianRupee,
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
