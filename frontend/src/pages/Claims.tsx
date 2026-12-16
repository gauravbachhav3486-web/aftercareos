import { useEffect, useState } from "react";
import { Plus, Download } from "lucide-react";
import { api, downloadCsv } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, StatusBadge, Modal } from "../components/ui";
import type { Me } from "../types";

export default function Claims({ me }: { me: Me }) {
  const [claims, setClaims] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState(""); const [sel, setSel] = useState<any>(null); const [elig, setElig] = useState<any>(null);
  const [showNew, setShowNew] = useState(false); const [reqs, setReqs] = useState<any[]>([]);
  const [nform, setNform] = useState({ request: "", description: "" });
  const isStaff = ["org_owner", "org_admin", "service_manager"].includes(me.role);

  async function load() {
    setLoading(true);
    try {
      const c = await api("/claims/"); setClaims(c.results || c);
      if (isStaff) { const r = await api("/service-requests/"); setReqs(r.results || r); }
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function open(c: any) { setSel(c); setElig(null); setReason(""); try { setElig(await api(`/claims/${c.id}/eligibility/`)); } catch (e: any) { setErr(e.message); } }
  async function decide(id: number, decision: string) {
    setErr("");
    try { await api(`/claims/${id}/decide/`, { method: "POST", body: JSON.stringify({ decision, reason, decision_type: "repair" }) }); setSel(null); setReason(""); load(); }
    catch (e: any) { setErr(e.message); }
  }
  async function createClaim(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/claims/", { method: "POST", body: JSON.stringify({ request: Number(nform.request), description: nform.description }) }); setShowNew(false); setNform({ request: "", description: "" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title={me.role === "dealer" ? "My claims" : "Warranty claims"} sub="Rule-based eligibility. A human approves or rejects every claim."
        actions={<>
          {isStaff && <button className="btn-ghost" onClick={() => downloadCsv("/analytics/export/?type=claims", "claims.csv")}><Download size={15} /> Export</button>}
          {isStaff && <button className="btn-primary" onClick={() => setShowNew(true)}><Plus size={15} /> New claim</button>}
        </>} />
      {err && <ErrorBox msg={err} />}
      {claims.length === 0 ? <Empty text="No claims yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full">
          <thead className="bg-canvas"><tr><th className="th">Ref</th><th className="th">Request</th><th className="th">Serial</th><th className="th">Customer</th><th className="th">Decision</th><th className="th">Reason</th><th className="th"></th></tr></thead>
          <tbody>{claims.map((c) => (
            <tr key={c.id} className="border-t border-slate-100">
              <td className="td font-medium">{c.ref_no}</td><td className="td">{c.request_ref}</td><td className="td">{c.serial_no}</td>
              <td className="td">{c.customer_name}</td><td className="td"><StatusBadge status={c.decision} /></td>
              <td className="td text-slate-500 max-w-[200px] truncate">{c.reason || "—"}</td>
              <td className="td"><button className="link text-xs" onClick={() => open(c)}>{isStaff ? "Review" : "View"}</button></td>
            </tr>))}</tbody>
        </table></div>
      )}
      {sel && (
        <Modal title={sel.ref_no} onClose={() => setSel(null)}>
          <div className="text-sm text-slate-500 mb-2">{sel.request_ref} · {sel.serial_no} · {sel.customer_name}</div>
          {sel.description && <p className="text-sm mb-3">{sel.description}</p>}
          {elig && <div className="text-sm mb-3">Eligibility: <b>{elig.eligible ? "Eligible" : "Not eligible"}</b> {elig.reason && <span className="text-slate-500">— {elig.reason}</span>}
            {elig.entitlement?.expires_on && <span className="text-slate-500"> · expires {elig.entitlement.expires_on}</span>}</div>}
          {sel.decided_at && <div className="text-xs text-slate-500 mb-3">Decided by {sel.decided_by_name || "staff"} on {new Date(sel.decided_at).toLocaleString()}</div>}
          {isStaff && sel.decision === "pending" && (
            <>
              <div><label className="label">Reason (required for rejection)</label><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
              <div className="mt-3 flex gap-2">
                <button className="btn-primary" onClick={() => decide(sel.id, "approved")}>Approve</button>
                <button className="btn-danger" onClick={() => decide(sel.id, "rejected")}>Reject</button>
              </div>
            </>
          )}
          <h4 className="font-semibold text-sm mt-5 mb-2">Decision history</h4>
          <ol className="border-l-2 border-teal/30 pl-4 space-y-2 text-sm">
            {(sel.events || []).map((ev: any, i: number) => (
              <li key={i}><b className="capitalize">{ev.to_decision}</b> <span className="text-slate-500 text-xs">— {new Date(ev.created_at).toLocaleString()}</span>{ev.note && <div className="text-slate-500 text-xs">{ev.note}</div>}</li>
            ))}
          </ol>
        </Modal>
      )}
      {showNew && (
        <Modal title="New warranty claim" onClose={() => setShowNew(false)}>
          <form onSubmit={createClaim} className="space-y-3">
            <div><label className="label">Service request</label>
              <select className="input" required value={nform.request} onChange={(e) => setNform({ ...nform, request: e.target.value })}>
                <option value="">Select request</option>{reqs.map((r) => <option key={r.id} value={r.id}>{r.ref_no} · {r.serial_no}</option>)}
              </select></div>
            <div><label className="label">Claim description</label><textarea className="input" rows={3} required value={nform.description} onChange={(e) => setNform({ ...nform, description: e.target.value })} /></div>
            <button className="btn-primary w-full">Submit claim</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
