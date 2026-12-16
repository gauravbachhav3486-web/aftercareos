import type { ReactNode } from "react";

export function PageTitle({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy">{title}</h1>
        {sub && <p className="text-sm text-slate-500 mt-1">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
export function Loading() { return <div className="animate-pulse space-y-3"><div className="h-8 bg-slate-200 rounded w-1/3" /><div className="h-24 bg-slate-200 rounded" /></div>; }
export function Empty({ text }: { text: string }) { return <div className="card p-8 text-center text-slate-500 text-sm">{text}</div>; }
export function ErrorBox({ msg }: { msg: string }) { return <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3 mb-4">{msg}</div>; }
export function StatCard({ label, value, hint, icon, tone = "teal", info }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: "teal" | "navy" | "amber" | "red" | "blue"; info?: string }) {
  const tones: Record<string, string> = {
    teal: "bg-teal/10 text-teal", navy: "bg-navy/10 text-navy", amber: "bg-amber-100 text-amber-700",
    red: "bg-red-100 text-red-600", blue: "bg-blue-100 text-blue-700",
  };
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">{label}{info && <span title={info} aria-label={info} className="cursor-help text-slate-400 hover:text-teal normal-case font-normal">ⓘ</span>}</div>
          <div className="text-2xl font-bold text-navy mt-1 truncate">{value}</div>
          {hint && <div className="text-xs text-slate-500 mt-0.5">{hint}</div>}
        </div>
        {icon && <div className={`h-9 w-9 shrink-0 rounded-lg grid place-items-center ${tones[tone]}`}>{icon}</div>}
      </div>
    </div>
  );
}
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    submitted: "bg-slate-100 text-slate-700", under_review: "bg-amber-100 text-amber-800", approved: "bg-teal/10 text-teal",
    assigned: "bg-blue-100 text-blue-800", in_progress: "bg-indigo-100 text-indigo-800", waiting_parts: "bg-orange-100 text-orange-800",
    waiting_customer: "bg-purple-100 text-purple-800", resolved: "bg-emerald-100 text-emerald-800", closed: "bg-slate-200 text-slate-700",
    rejected: "bg-red-100 text-red-700", cancelled: "bg-slate-200 text-slate-600",
    active: "bg-emerald-100 text-emerald-800", expired: "bg-red-100 text-red-700", pending: "bg-amber-100 text-amber-800",
    completed: "bg-emerald-100 text-emerald-800", scheduled: "bg-slate-100 text-slate-700", diagnosing: "bg-amber-100 text-amber-800",
    trialing: "bg-blue-100 text-blue-800", suspended: "bg-red-100 text-red-700", paid: "bg-emerald-100 text-emerald-800",
    unpaid: "bg-amber-100 text-amber-800", verified: "bg-emerald-100 text-emerald-800", no_policy: "bg-slate-100 text-slate-600",
    not_registered: "bg-slate-100 text-slate-600", unknown: "bg-slate-100 text-slate-600",
  };
  return <span className={`badge ${map[status] || "bg-slate-100 text-slate-700"}`}>{status.replace(/_/g, " ")}</span>;
}
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-navy/40 p-4 overflow-y-auto" onClick={onClose}>
      <div className="card max-w-lg mx-auto mt-10 p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-navy">{title}</h3>
          <button className="text-slate-400 hover:text-slate-600 text-lg leading-none" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
