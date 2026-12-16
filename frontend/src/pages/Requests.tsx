import { useEffect, useState } from "react";
import { Plus, Download, Paperclip } from "lucide-react";
import { api, downloadCsv } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, StatusBadge, Modal } from "../components/ui";
import type { Me } from "../types";

const NEXT: Record<string, string[]> = {
  submitted: ["under_review", "rejected", "cancelled"], under_review: ["approved", "rejected", "cancelled"],
  approved: ["assigned", "cancelled"], assigned: ["in_progress", "cancelled"],
  in_progress: ["waiting_parts", "waiting_customer", "resolved"], waiting_parts: ["in_progress", "resolved"],
  waiting_customer: ["in_progress", "resolved"], resolved: ["closed"], closed: [], rejected: [], cancelled: [],
};

export default function Requests({ me }: { me: Me }) {
  const [reqs, setReqs] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<any>(null);
  const [techs, setTechs] = useState<any[]>([]); const [centres, setCentres] = useState<any[]>([]);
  const [assign, setAssign] = useState({ technician: "", service_centre: "" });
  const [note, setNote] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [units, setUnits] = useState<any[]>([]); const [customers, setCustomers] = useState<any[]>([]);
  const [nform, setNform] = useState({ product_unit: "", customer: "", category: "Leakage", description: "", priority: "normal" });
  const [file, setFile] = useState<File | null>(null);
  const isStaff = ["org_owner", "org_admin", "service_manager"].includes(me.role);

  async function load() {
    setLoading(true);
    try {
      const r = await api("/service-requests/"); setReqs(r.results || r);
      if (isStaff) {
        const [t, c, u, cu] = await Promise.all([api("/technicians/"), api("/service-centres/"), api("/product-units/"), api("/customers/")]);
        setTechs(t.results || t); setCentres(c.results || c); setUnits(u.results || u); setCustomers(cu.results || cu);
      } else if (me.role === "customer") {
        const p = await api("/public/portal/products/");
        setUnits(p.map((x: any) => ({ id: x.product_unit, serial_no: x.serial_no, model_name: x.model })));
      }
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function transition(id: number, to: string) {
    setErr("");
    try { await api(`/service-requests/${id}/transition/`, { method: "POST", body: JSON.stringify({ to_status: to, note }) }); setNote(""); load(); setSel(null); }
    catch (e: any) { setErr(e.message); }
  }
  async function doAssign(e: React.FormEvent) {
    e.preventDefault(); if (!sel) return; setErr("");
    try {
      await api("/assignments/", { method: "POST", body: JSON.stringify({
        request: sel.id, technician: assign.technician ? Number(assign.technician) : null,
        service_centre: assign.service_centre ? Number(assign.service_centre) : null,
      }) });
      setAssign({ technician: "", service_centre: "" }); load(); setSel(null);
    } catch (e: any) { setErr(e.message); }
  }
  async function createReq(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try {
      const created = await api("/service-requests/", { method: "POST", body: JSON.stringify({
        product_unit: Number(nform.product_unit), customer: nform.customer ? Number(nform.customer) : undefined,
        category: nform.category, description: nform.description,
      }) });
      if (file) {
        const fd = new FormData(); fd.append("file", file); fd.append("request", String(created.id));
        await api("/attachments/", { method: "POST", body: fd });
      }
      setShowNew(false); setNform({ product_unit: "", customer: "", category: "Leakage", description: "", priority: "normal" }); setFile(null); load();
    } catch (e: any) { setErr(e.message); }
  }
  async function uploadAttachment(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f || !sel) return;
    const fd = new FormData(); fd.append("file", f); fd.append("request", String(sel.id));
    try { await api("/attachments/", { method: "POST", body: fd }); load(); } catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  const canCreate = isStaff || me.role === "customer";
  return (
    <div>
      <PageTitle title={me.role === "customer" ? "My requests" : me.role === "technician" ? "Assigned requests" : me.role === "dealer" ? "My requests" : "Service requests"}
        sub="Status lifecycle with a timestamped timeline."
        actions={<>
          {isStaff && <button className="btn-ghost" onClick={() => downloadCsv("/analytics/export/?type=requests", "requests.csv")}><Download size={15} /> Export</button>}
          {canCreate && <button className="btn-primary" onClick={() => setShowNew(true)}><Plus size={15} /> New request</button>}
        </>} />
      {err && <ErrorBox msg={err} />}
      {reqs.length === 0 ? <Empty text="No service requests yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full">
          <thead className="bg-canvas"><tr><th className="th">Ref</th><th className="th">Serial</th><th className="th">Customer</th><th className="th">Category</th><th className="th">Technician</th><th className="th">Status</th><th className="th"></th></tr></thead>
          <tbody>{reqs.map((r) => (
            <tr key={r.id} className="border-t border-slate-100">
              <td className="td font-medium">{r.ref_no}</td><td className="td">{r.serial_no}</td><td className="td">{r.customer_name}</td>
              <td className="td">{r.category}</td><td className="td text-slate-500">{r.assigned_technician || "—"}</td>
              <td className="td"><StatusBadge status={r.status} /></td>
              <td className="td"><button className="link text-xs" onClick={() => { setSel(r); setNote(""); }}>Open</button></td>
            </tr>))}</tbody>
        </table></div>
      )}
      {sel && (
        <Modal title={sel.ref_no} onClose={() => setSel(null)}>
          <div className="text-sm text-slate-500 mb-3">{sel.serial_no} · {sel.customer_name} · <StatusBadge status={sel.status} /></div>
          <p className="text-sm mb-4">{sel.description}</p>
          {sel.attachments?.length > 0 && (
            <div className="mb-4">
              <div className="label">Attachments</div>
              <ul className="space-y-1 text-sm">{sel.attachments.map((a: any) => (
                <li key={a.id}><a className="link inline-flex items-center gap-1" href={a.file} target="_blank" rel="noreferrer"><Paperclip size={13} /> {a.mime_type} · {Math.round(a.size / 1024)} KB</a></li>
              ))}</ul>
            </div>
          )}
          {isStaff && (
            <label className="btn-ghost text-xs cursor-pointer mb-4 inline-flex">
              <Paperclip size={13} /> Attach file
              <input type="file" className="hidden" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={uploadAttachment} />
            </label>
          )}
          {isStaff && ["submitted", "under_review", "approved"].includes(sel.status) && (
            <form onSubmit={doAssign} className="rounded-lg border border-slate-200 p-3 mb-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Assign technician</div>
              <div className="grid sm:grid-cols-2 gap-2">
                <select className="input" value={assign.technician} onChange={(e) => setAssign({ ...assign, technician: e.target.value })}>
                  <option value="">Technician</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <select className="input" value={assign.service_centre} onChange={(e) => setAssign({ ...assign, service_centre: e.target.value })}>
                  <option value="">Service centre</option>{centres.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <button className="btn-primary text-xs">Assign</button>
            </form>
          )}
          <div className="mb-3"><label className="label">Note (optional)</label><input className="input" value={note} onChange={(e) => setNote(e.target.value)} /></div>
          <div className="flex flex-wrap gap-2">
            {(NEXT[sel.status] || []).filter((n) => {
              if (me.role === "customer") return n === "cancelled";
              if (me.role === "technician") return ["in_progress", "waiting_parts", "waiting_customer", "resolved"].includes(n);
              if (me.role === "dealer") return false;
              return true;
            }).map((n) => <button key={n} className="btn-ghost text-xs" onClick={() => transition(sel.id, n)}>Move to {n.replace(/_/g, " ")}</button>)}
          </div>
          <h4 className="font-semibold text-sm mt-5 mb-2">Timeline</h4>
          <ol className="border-l-2 border-teal/30 pl-4 space-y-2 text-sm">
            {(sel.events || []).map((ev: any, i: number) => (
              <li key={i}><b className="capitalize">{ev.to_status.replace(/_/g, " ")}</b> <span className="text-slate-500 text-xs">— {new Date(ev.created_at).toLocaleString()}</span>{ev.note && <div className="text-slate-500 text-xs">{ev.note}</div>}</li>
            ))}
          </ol>
        </Modal>
      )}
      {showNew && (
        <Modal title="New service request" onClose={() => setShowNew(false)}>
          <form onSubmit={createReq} className="space-y-3">
            <div><label className="label">Product serial</label>
              <select className="input" required value={nform.product_unit} onChange={(e) => setNform({ ...nform, product_unit: e.target.value })}>
                <option value="">Select serial</option>{units.map((u) => <option key={u.id} value={u.id}>{u.serial_no} · {u.model_name}</option>)}
              </select></div>
            {isStaff && <div><label className="label">Customer</label>
              <select className="input" required value={nform.customer} onChange={(e) => setNform({ ...nform, customer: e.target.value })}>
                <option value="">Select customer</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
              </select></div>}
            <div><label className="label">Category</label>
              <select className="input" value={nform.category} onChange={(e) => setNform({ ...nform, category: e.target.value })}>
                {["Leakage", "Motor noise", "No power", "Filter issue", "Installation", "Other"].map((c) => <option key={c}>{c}</option>)}
              </select></div>
            <div><label className="label">Description</label><textarea className="input" rows={3} required value={nform.description} onChange={(e) => setNform({ ...nform, description: e.target.value })} /></div>
            <div><label className="label">Attachment (optional)</label><input type="file" className="text-sm" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
            <button className="btn-primary w-full">Create request</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
