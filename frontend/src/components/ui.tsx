export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return <div className="mb-6"><h1 className="text-2xl font-bold text-navy">{title}</h1>{sub && <p className="text-sm text-slate-500 mt-1">{sub}</p>}</div>;
}
export function Loading() { return <div className="animate-pulse space-y-3"><div className="h-8 bg-slate-200 rounded w-1/3" /><div className="h-24 bg-slate-200 rounded" /></div>; }
export function Empty({ text }: { text: string }) { return <div className="card p-8 text-center text-slate-500 text-sm">{text}</div>; }
export function ErrorBox({ msg }: { msg: string }) { return <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">{msg}</div>; }
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    submitted: "bg-slate-100 text-slate-700", under_review: "bg-amber-100 text-amber-800", approved: "bg-teal/10 text-teal",
    assigned: "bg-blue-100 text-blue-800", in_progress: "bg-indigo-100 text-indigo-800", waiting_parts: "bg-orange-100 text-orange-800",
    resolved: "bg-emerald-100 text-emerald-800", closed: "bg-slate-200 text-slate-700", rejected: "bg-red-100 text-red-700",
    active: "bg-emerald-100 text-emerald-800", expired: "bg-red-100 text-red-700", pending: "bg-amber-100 text-amber-800",
  };
  return <span className={`badge ${map[status] || "bg-slate-100 text-slate-700"}`}>{status.replace(/_/g, " ")}</span>;
}
