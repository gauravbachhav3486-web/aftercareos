import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, ChevronLeft, ChevronRight, CheckCircle2, BookOpen } from "lucide-react";
import { api } from "../api";
import type { Me } from "../types";
import { ROLE_LABELS, type Role } from "../help/content";

interface Step { title: string; body: string; link?: { to: string; label: string } }

const STEPS: Record<Role, Step[]> = {
  org_owner: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Organization Owner. This short tour shows where everything is. You can skip it any time and restart it from Help & Documentation." },
    { title: "Your dashboard", body: "The dashboard shows live numbers from your database: products, customers, warranties, service requests, claims, repairs, dealers and technicians." },
    { title: "Important metrics", body: "Watch Active warranties, Service requests (open count) and Pending claims. The charts show the last 6 months of requests and repairs and the request status split." },
    { title: "Your modules", body: "Use the left sidebar: Products, Customers, Warranty, Service Requests, Warranty Claims, Repairs, Dealers & Centres, Technicians, Analytics, Notifications, Billing and Settings." },
    { title: "Your first workflow", body: "Start by adding a product category, model and serial number in Products, then create a warranty policy and register a product in Warranty.", link: { to: "/app/products", label: "Open Products" } },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual, role guides, workflows, FAQs and troubleshooting. You can restart this tour from there.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
  org_admin: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Organization Admin. This short tour shows where everything is. You can skip it any time and restart it from Help & Documentation." },
    { title: "Your dashboard", body: "The dashboard shows live numbers from your database: products, customers, warranties, service requests, claims, repairs, dealers and technicians." },
    { title: "Important metrics", body: "Watch Active warranties, Service requests (open count) and Pending claims. The charts show the last 6 months of requests and repairs and the request status split." },
    { title: "Your modules", body: "Use the left sidebar: Products, Customers, Warranty, Service Requests, Warranty Claims, Repairs, Dealers & Centres, Technicians, Analytics, Notifications, Billing and Settings." },
    { title: "Your first workflow", body: "Invite your team from Settings, then add products and a warranty policy so requests can be raised against real serial numbers.", link: { to: "/app/settings", label: "Open Settings" } },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual, role guides, workflows, FAQs and troubleshooting. You can restart this tour from there.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
  service_manager: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Service Manager. This short tour shows your service workspace." },
    { title: "Your dashboard", body: "The Service Manager dashboard shows open requests, pending claims, in-progress work and average resolution time." },
    { title: "Important metrics", body: "Open requests and Pending claims are your queue. Avg resolution is the average days from request creation to resolution." },
    { title: "Your modules", body: "Sidebar: Service Requests, Warranty Claims, Repairs, Dealers & Centres, Technicians, Analytics and Notifications." },
    { title: "Your first workflow", body: "Open Service Requests, review a new request, move it to approved and assign a technician. Then track the repair to completion.", link: { to: "/app/requests", label: "Open Service Requests" } },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual, role guides, workflows, FAQs and troubleshooting.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
  dealer: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Dealer. This short tour shows your dealer workspace." },
    { title: "Your dashboard", body: "The dealer dashboard shows your requests, open count, claims and approved claims." },
    { title: "Important metrics", body: "My requests and Open show the requests linked to your dealer record. My claims and Approved claims show claim decisions." },
    { title: "Your modules", body: "Sidebar: My Requests, My Claims and Notifications." },
    { title: "Your first workflow", body: "Open My Requests to follow the status of requests linked to you, and My Claims to see decisions.", link: { to: "/app/requests", label: "Open My Requests" } },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual, role guides, workflows, FAQs and troubleshooting.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
  technician: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Technician. This short tour shows your jobs workspace." },
    { title: "Your dashboard", body: "My Jobs shows the requests assigned to you and your repairs." },
    { title: "Important metrics", body: "Assigned and In progress show your active workload. Repairs completed and Total repairs show your repair history." },
    { title: "Your modules", body: "Sidebar: Assigned Requests, My Repairs and Notifications." },
    { title: "Your first workflow", body: "Open Assigned Requests, set a request to in_progress, then record diagnosis and notes in My Repairs and mark it completed.", link: { to: "/app/requests", label: "Open Assigned Requests" } },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual, role guides, workflows, FAQs and troubleshooting.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
  customer: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Customer. This short tour shows your personal portal." },
    { title: "Your dashboard", body: "Your dashboard shows your products, warranty status and service requests." },
    { title: "Important metrics", body: "My products and Active warranties show your registered products. My requests and Open requests show your service activity." },
    { title: "Your modules", body: "Sidebar: My Products, My Requests, Repair Progress, Notifications and Profile." },
    { title: "Your first workflow", body: "Register your product serial number in My Products, then raise a service request from My Requests.", link: { to: "/app/my-products", label: "Open My Products" } },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual, role guides, workflows, FAQs and troubleshooting.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
  finance_manager: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Finance Manager. This short tour shows your payments workspace." },
    { title: "Payments & Audit", body: "Open Payments & Audit to view verified payments, reconcile reports and export receipts." },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
  auditor: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Auditor. This short tour shows your read-only payments workspace." },
    { title: "Payments & Audit", body: "Open Payments & Audit to view verified transactions, evidence and audit logs." },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
  super_admin: [
    { title: "Welcome to AftercareOS", body: "You are signed in as Platform Super Admin. This short tour shows the platform workspace." },
    { title: "Your dashboard", body: "Platform Overview shows organizations, users, service requests, claims and registered products across the platform." },
    { title: "Important metrics", body: "Total and Active organizations, Total users and Suspended organizations are the key platform numbers." },
    { title: "Your modules", body: "Sidebar: Organizations, User Accounts, Audit Logs and Notifications." },
    { title: "Your first workflow", body: "Open Organizations to review organizations and change subscription status, or User Accounts to activate/deactivate a user.", link: { to: "/app/organizations", label: "Open Organizations" } },
    { title: "Help & Documentation", body: "The Help & Documentation item in the sidebar has the full user manual, role guides, workflows, FAQs and troubleshooting.", link: { to: "/app/help", label: "Open Help Center" } },
  ],
};

export default function Onboarding({ me }: { me: Me }) {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const steps = STEPS[me.role] || STEPS.customer;

  useEffect(() => {
    let cancelled = false;
    api("/help/progress/me/")
      .then((p) => {
        if (cancelled) return;
        if (!p.onboarding_completed) { setStep(Math.min(p.onboarding_step || 0, steps.length - 1)); setVisible(true); }
      })
      .catch(() => {});
    const restart = () => { setStep(0); setVisible(true); };
    window.addEventListener("aco:restart-tour", restart);
    return () => { cancelled = true; window.removeEventListener("aco:restart-tour", restart); };
  }, [me.id, me.role]);

  if (!visible) return null;
  const s = steps[step];
  const last = step === steps.length - 1;

  async function finish() {
    setVisible(false);
    try { await api("/help/progress/complete/", { method: "POST" }); } catch { /* non-blocking */ }
  }
  async function skip() {
    setVisible(false);
    try { await api("/help/progress/complete/", { method: "POST" }); } catch { /* non-blocking */ }
  }
  async function go(next: number) {
    const clamped = Math.max(0, Math.min(steps.length - 1, next));
    setStep(clamped);
    try { await api("/help/progress/step/", { method: "POST", body: JSON.stringify({ step: clamped }) }); } catch { /* non-blocking */ }
  }

  return (
    <div className="fixed inset-0 z-[60] bg-navy/50 p-4 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Onboarding tour">
      <div className="card max-w-lg w-full p-6 relative">
        <button className="absolute right-4 top-4 text-slate-400 hover:text-navy" onClick={skip} aria-label="Close tour"><X size={18} /></button>
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-teal">
          <BookOpen size={14} /> {ROLE_LABELS[me.role] || me.role} onboarding
        </div>
        <div className="mt-1 text-xs text-slate-500">Step {step + 1} of {steps.length}</div>
        <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full bg-teal transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
        <h2 className="text-xl font-bold text-navy mt-4">{s.title}</h2>
        <p className="text-sm text-slate-600 leading-relaxed mt-2">{s.body}</p>
        {s.link && (
          <Link to={s.link.to} className="link text-sm inline-flex items-center gap-1 mt-3" onClick={finish}>
            {s.link.label} <ChevronRight size={14} />
          </Link>
        )}
        <div className="flex items-center justify-between mt-6 gap-2">
          <button className="text-xs text-slate-500 hover:text-navy" onClick={skip}>Skip tour</button>
          <div className="flex gap-2">
            <button className="btn-ghost text-xs" disabled={step === 0} onClick={() => go(step - 1)}><ChevronLeft size={14} /> Previous</button>
            {last ? (
              <button className="btn-primary text-xs" onClick={finish}><CheckCircle2 size={14} /> Finish</button>
            ) : (
              <button className="btn-primary text-xs" onClick={() => go(step + 1)}>Next <ChevronRight size={14} /></button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
