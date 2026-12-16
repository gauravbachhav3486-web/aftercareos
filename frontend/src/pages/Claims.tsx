import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, StatusBadge } from "../components/ui";

export default function Claims() {
  const [claims, setClaims] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState(""); const [sel, setSel] = useState<any>(null); const [elig, setElig] = useState<any>(null);
  async function load() {
    setLoading(true);
    try { const c = await api("/claims/"); setClaims(c.results || c); } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function open(c: any) { setSel(c); setElig(null); try { setElig(await api(`/claims/${c.id}/eligibility/`)); } catch (e: any) { setErr(e.message); } }
  async function decide(id: number, decision: string) {
    setErr("");
    try { await api(`/claims/${id}/decide/`, { method: "POST", body: JSON.stringify({ decision, reason, decision_type: "repair" }) }); setSel(null); setReason(""); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Warranty claims" sub="Rule-based eligibility. A human approves or rejects — no AI authorisation." />
      {err && <ErrorBox msg={err} />}
      {claims.length === 0 ? <Empty text="No claims yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-canvas text-left text-slate-500"><tr><th className="p-3">Ref</th><th className="p-3">Request</th><th className="p-3">Decision</th><th className="p-3">Reason</th><th className="p-3"></th></tr></thead>
          <tbody>{claims.map((c) => (
            <tr key={c.id} className="border-t border-slate-100"><td className="p-3 font-medium">{c.ref_no}</td><td className="p-3">#{c.request}</td>
              <td className="p-3"><StatusBadge status={c.decision} /></td><td className="p-3 text-slate-500">{c.reason || "—"}</td>
              <td className="p-3"><button className="text-teal text-xs" onClick={() => open(c)}>Review</button></td></tr>))}</tbody>
        </table></div>
      )}
      {sel && (
        <div className="card p-5 mt-5 text-sm">
          <h3 className="font-bold text-navy">{sel.ref_no}</h3>
          {elig && <div className="mt-2">Eligibility: <b>{elig.eligible ? "Eligible" : "Not eligible"}</b> {elig.reason && <span className="text-slate-500">— {elig.reason}</span>}
            {elig.entitlement?.expires_on && <span className="text-slate-500"> · expires {elig.entitlement.expires_on}</span>}</div>}
          <div className="mt-3"><label className="label">Reason (required for rejection)</label><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
          <div className="mt-3 flex gap-2">
            <button className="btn-primary" onClick={() => decide(sel.id, "approved")}>Approve</button>
            <button className="btn-ghost text-red-600" onClick={() => decide(sel.id, "rejected")}>Reject</button>
          </div>
        </div>
      )}
    </div>
  );
}
