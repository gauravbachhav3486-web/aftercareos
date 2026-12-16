import { Link, NavLink, useNavigate } from "react-router-dom";
import { clearToken } from "../api";
import type { Me } from "../types";

const NAV: Record<string, { to: string; label: string }[]> = {
  org_owner: [
    { to: "/app", label: "Dashboard" }, { to: "/app/products", label: "Products" }, { to: "/app/warranty", label: "Warranty" },
    { to: "/app/requests", label: "Service requests" }, { to: "/app/claims", label: "Claims" }, { to: "/app/network", label: "Dealers & centres" },
    { to: "/app/analytics", label: "Analytics" }, { to: "/app/billing", label: "Billing" }, { to: "/app/settings", label: "Settings" },
  ],
  org_admin: [
    { to: "/app", label: "Dashboard" }, { to: "/app/products", label: "Products" }, { to: "/app/warranty", label: "Warranty" },
    { to: "/app/requests", label: "Service requests" }, { to: "/app/claims", label: "Claims" }, { to: "/app/network", label: "Dealers & centres" },
    { to: "/app/analytics", label: "Analytics" }, { to: "/app/billing", label: "Billing" }, { to: "/app/settings", label: "Settings" },
  ],
  service_manager: [
    { to: "/app", label: "Dashboard" }, { to: "/app/requests", label: "Service requests" }, { to: "/app/claims", label: "Claims" },
    { to: "/app/network", label: "Dealers & centres" }, { to: "/app/analytics", label: "Analytics" },
  ],
  dealer: [{ to: "/app", label: "Dealer dashboard" }, { to: "/app/requests", label: "My requests" }, { to: "/app/claims", label: "My claims" }],
  technician: [{ to: "/app", label: "My jobs" }, { to: "/app/requests", label: "Assigned requests" }],
  customer: [{ to: "/app", label: "My dashboard" }, { to: "/app/requests", label: "My requests" }],
  super_admin: [{ to: "/app", label: "Platform overview" }, { to: "/app/settings", label: "Organizations" }],
};

export default function Shell({ me, children }: { me: Me; children: React.ReactNode }) {
  const nav = useNavigate();
  const items = NAV[me.role] || NAV.customer;
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-60 bg-navy text-white md:min-h-screen p-4 flex md:flex-col gap-2 md:gap-1 overflow-x-auto">
        <Link to="/app" className="font-bold text-lg px-2 py-2 whitespace-nowrap">Aftercare<span className="text-teal">OS</span></Link>
        <nav className="flex md:flex-col gap-1">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.to === "/app"}
              className={({ isActive }) => `px-3 py-2 rounded-lg text-sm whitespace-nowrap ${isActive ? "bg-teal text-white" : "text-slate-200 hover:bg-white/10"}`}>
              {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="md:mt-auto pt-4 border-t border-white/10 text-xs">
          <div className="font-medium truncate">{me.first_name || me.email}</div>
          <div className="text-slate-400 truncate">{me.organization_name || "Platform"}</div>
          <button className="mt-2 text-teal hover:underline" onClick={() => { clearToken(); nav("/login"); }}>Sign out</button>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full">
        {children}
        <footer className="mt-10 pt-4 border-t border-slate-200 text-xs text-slate-400">
          AftercareOS — Engineered by Gaurav Bachhav
        </footer>
      </main>
    </div>
  );
}
