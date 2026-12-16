import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, StatusBadge } from "../components/ui";

const NEXT: Record<string, string[]> = {
  submitted: ["under_review", "rejected"], under_review: ["approved", "rejected"], approved: ["assigned"],
  assigned: ["in_progress"], in_progress: ["waiting_parts", "resolved"], waiting_parts: ["in_progress", "resolved"],
  resolved: ["closed"], closed: [], rejected: [],
};

export default function Requests() {
  const [reqs, setReqs] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<any>(null);
  async function load() {
    setLoading(true);
    try { const r = await api("/service-requests/"); setReqs(r.results || r); } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function transition(id: number, to: string) {
    try { await api(`/service-requests/${id}/transition/`, { method: "POST", body: JSON.stringify({ to_status: to }) }); load(); if (sel?.id === id) setSel(null); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Service requests" sub="Status lifecycle with a timestamped timeline." />
      {err && <ErrorBox msg={err} />}
      {reqs.length === 0 ? <Empty text="No service requests yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-canvas text-left text-slate-500"><tr><th className="p-3">Ref</th><th className="p-3">Serial</th><th className="p-3">Customer</th><th className="p-3">Category</th><th className="p-3">Status</th><th className="p-3"></th></tr></thead>
          <tbody>{reqs.map((r) => (
            <tr key={r.id} className="border-t border-slate-100">
              <td className="p-3 font-medium">{r.ref_no}</td><td className="p-3">{r.serial_no}</td><td className="p-3">{r.customer_name}</td>
              <td className="p-3">{r.category}</td><td className="p-3"><StatusBadge status={r.status} /></td>
              <td className="p-3"><button className="text-teal text-xs" onClick={() => setSel(r)}>Open</button></td>
            </tr>))}</tbody>
        </table></div>
      )}
      {sel && (
        <div className="card p-5 mt-5">
          <div className="flex justify-between items-start">
            <div><h3 className="font-bold text-navy">{sel.ref_no}</h3><p className="text-sm text-slate-500">{sel.serial_no} · {sel.customer_name}</p></div>
            <button className="text-slate-400" onClick={() => setSel(null)}>✕</button>
          </div>
          <p className="text-sm mt-3">{sel.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(NEXT[sel.status] || []).map((n) => <button key={n} className="btn-ghost text-xs" onClick={() => transition(sel.id, n)}>Move to {n.replace(/_/g, " ")}</button>)}
          </div>
          <h4 className="font-semibold text-sm mt-5 mb-2">Timeline</h4>
          <ol className="border-l-2 border-teal/30 pl-4 space-y-2 text-sm">
            {(sel.events || []).map((ev: any, i: number) => (
              <li key={i}><b>{ev.to_status.replace(/_/g, " ")}</b> <span className="text-slate-500">— {new Date(ev.created_at).toLocaleString()}</span>{ev.note && <div className="text-slate-500">{ev.note}</div>}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
