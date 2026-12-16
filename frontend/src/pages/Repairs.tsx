import { useEffect, useState } from "react";
import { Plus, Download } from "lucide-react";
import { api, downloadCsv } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, StatusBadge, Modal } from "../components/ui";
import type { Me } from "../types";

const NEXT: Record<string, string[]> = {
  scheduled: ["diagnosing", "in_progress", "cancelled"], diagnosing: ["in_progress", "waiting_parts", "cancelled"],
  in_progress: ["waiting_parts", "completed", "cancelled"], waiting_parts: ["in_progress", "completed"],
  completed: [], cancelled: [],
};

export default function Repairs({ me }: { me: Me }) {
  const [rows, setRows] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<any>(null);
  const [form, setForm] = useState({ diagnosis: "", repair_notes: "", replacement_details: "", status: "" });
  const [showNew, setShowNew] = useState(false);
  const [reqs, setReqs] = useState<any[]>([]); const [techs, setTechs] = useState<any[]>([]);
  const [nform, setNform] = useState({ request: "", technician: "" });
  const isStaff = ["org_owner", "org_admin", "service_manager"].includes(me.role);
  const canEdit = isStaff || me.role === "technician";

  async function load() {
    setLoading(true);
    try {
      const r = await api("/repairs/"); setRows(r.results || r);
      if (isStaff) {
        const [rq, t] = await Promise.all([api("/service-requests/"), api("/technicians/")]);
        setReqs(rq.results || rq); setTechs(t.results || t);
      }
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  function open(r: any) { setSel(r); setForm({ diagnosis: r.diagnosis || "", repair_notes: r.repair_notes || "", replacement_details: r.replacement_details || "", status: r.status }); }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!sel) return; setErr("");
    try { await api(`/repairs/${sel.id}/update_status/`, { method: "POST", body: JSON.stringify(form) }); setSel(null); load(); }
    catch (e: any) { setErr(e.message); }
  }
  async function confirmRepair(id: number) {
    try { await api(`/repairs/${id}/confirm/`, { method: "POST" }); load(); } catch (e: any) { setErr(e.message); }
  }
  async function createRepair(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/repairs/", { method: "POST", body: JSON.stringify({ request: Number(nform.request), technician: nform.technician ? Number(nform.technician) : null }) }); setShowNew(false); setNform({ request: "", technician: "" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title={me.role === "technician" ? "My repairs" : me.role === "customer" ? "Repair progress" : "Repairs"} sub="Diagnosis, repair notes, parts used and completion tracking."
        actions={<>
          {isStaff && <button className="btn-ghost" onClick={() => downloadCsv("/analytics/export/?type=repairs", "repairs.csv")}><Download size={15} /> Export</button>}
          {isStaff && <button className="btn-primary" onClick={() => setShowNew(true)}><Plus size={15} /> New repair</button>}
        </>} />
      {err && <ErrorBox msg={err} />}
      {rows.length === 0 ? <Empty text="No repairs yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full">
          <thead className="bg-canvas"><tr><th className="th">Ref</th><th className="th">Request</th><th className="th">Serial</th><th className="th">Technician</th><th className="th">Status</th><th className="th">Completed</th><th className="th"></th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id} className="border-t border-slate-100">
              <td className="td font-medium">{r.ref_no}</td><td className="td">{r.request_ref}</td><td className="td">{r.serial_no}</td>
              <td className="td text-slate-500">{r.technician_name || "—"}</td><td className="td"><StatusBadge status={r.status} /></td>
              <td className="td text-slate-500">{r.completed_at ? new Date(r.completed_at).toLocaleDateString() : "—"}</td>
              <td className="td"><button className="link text-xs" onClick={() => open(r)}>{canEdit ? "Update" : "View"}</button></td>
            </tr>))}</tbody>
        </table></div>
      )}
      {sel && (
        <Modal title={sel.ref_no} onClose={() => setSel(null)}>
          <div className="text-sm text-slate-500 mb-3">{sel.request_ref} · {sel.serial_no} · {sel.customer_name} · <StatusBadge status={sel.status} /></div>
          {canEdit ? (
            <form onSubmit={save} className="space-y-3">
              <div><label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {[sel.status, ...(NEXT[sel.status] || [])].filter((v, i, a) => a.indexOf(v) === i).map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
                </select></div>
              <div><label className="label">Diagnosis</label><textarea className="input" rows={2} value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} /></div>
              <div><label className="label">Repair notes</label><textarea className="input" rows={2} value={form.repair_notes} onChange={(e) => setForm({ ...form, repair_notes: e.target.value })} /></div>
              <div><label className="label">Replacement details</label><input className="input" value={form.replacement_details} onChange={(e) => setForm({ ...form, replacement_details: e.target.value })} /></div>
              {sel.parts?.length > 0 && <div className="text-xs text-slate-500">Parts: {sel.parts.map((p: any) => `${p.name} ×${p.quantity}`).join(", ")}</div>}
              <button className="btn-primary w-full">Save update</button>
            </form>
          ) : (
            <div className="text-sm space-y-2">
              <div><span className="text-slate-500">Diagnosis:</span> {sel.diagnosis || "—"}</div>
              <div><span className="text-slate-500">Repair notes:</span> {sel.repair_notes || "—"}</div>
              <div><span className="text-slate-500">Replacement:</span> {sel.replacement_details || "—"}</div>
              {sel.parts?.length > 0 && <div><span className="text-slate-500">Parts:</span> {sel.parts.map((p: any) => `${p.name} ×${p.quantity}`).join(", ")}</div>}
              {me.role === "customer" && sel.status === "completed" && !sel.customer_confirmed_at && (
                <button className="btn-primary" onClick={() => confirmRepair(sel.id)}>Confirm repair completed</button>
              )}
              {sel.customer_confirmed_at && <div className="text-teal text-xs">Confirmed on {new Date(sel.customer_confirmed_at).toLocaleString()}</div>}
            </div>
          )}
        </Modal>
      )}
      {showNew && (
        <Modal title="New repair" onClose={() => setShowNew(false)}>
          <form onSubmit={createRepair} className="space-y-3">
            <div><label className="label">Service request</label>
              <select className="input" required value={nform.request} onChange={(e) => setNform({ ...nform, request: e.target.value })}>
                <option value="">Select request</option>{reqs.map((r) => <option key={r.id} value={r.id}>{r.ref_no} · {r.serial_no}</option>)}
              </select></div>
            <div><label className="label">Technician</label>
              <select className="input" value={nform.technician} onChange={(e) => setNform({ ...nform, technician: e.target.value })}>
                <option value="">Unassigned</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select></div>
            <button className="btn-primary w-full">Create repair</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
