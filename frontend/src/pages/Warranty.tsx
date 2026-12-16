import { useEffect, useState } from "react";
import { Plus, Download } from "lucide-react";
import { api, downloadCsv } from "../api";
import { PageTitle, Loading, ErrorBox, StatusBadge, Modal } from "../components/ui";

export default function Warranty() {
  const [policies, setPolicies] = useState<any[]>([]); const [regs, setRegs] = useState<any[]>([]);
  const [units, setUnits] = useState<any[]>([]); const [customers, setCustomers] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", duration_months: 12, start_basis: "invoice_date", scope: "" });
  const [ent, setEnt] = useState<any>(null);
  const [showReg, setShowReg] = useState(false);
  const [rform, setRform] = useState({ product_unit: "", customer: "", policy: "", invoice_date: "" });
  async function load() {
    setLoading(true);
    try {
      const [p, r, u, c] = await Promise.all([api("/warranty-policies/"), api("/registrations/"), api("/product-units/"), api("/customers/")]);
      setPolicies(p.results || p); setRegs(r.results || r); setUnits(u.results || u); setCustomers(c.results || c);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/warranty-policies/", { method: "POST", body: JSON.stringify({ ...form, duration_months: Number(form.duration_months) }) }); setForm({ name: "", duration_months: 12, start_basis: "invoice_date", scope: "" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  async function addReg(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try {
      await api("/registrations/", { method: "POST", body: JSON.stringify({
        product_unit: Number(rform.product_unit), customer: rform.customer ? Number(rform.customer) : null,
        policy: rform.policy ? Number(rform.policy) : null, invoice_date: rform.invoice_date || null,
      }) });
      setShowReg(false); setRform({ product_unit: "", customer: "", policy: "", invoice_date: "" }); load();
    } catch (e: any) { setErr(e.message); }
  }
  async function check(id: number) { try { setEnt(await api(`/registrations/${id}/entitlement/`)); } catch (e: any) { setErr(e.message); } }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Warranty" sub="Configurable policies and component rules. Entitlement is computed deterministically by the backend."
        actions={<>
          <button className="btn-ghost" onClick={() => downloadCsv("/analytics/export/?type=warranties", "warranties.csv")}><Download size={15} /> Export</button>
          <button className="btn-primary" onClick={() => setShowReg(true)}><Plus size={15} /> Register product</button>
        </>} />
      {err && <ErrorBox msg={err} />}
      <form onSubmit={add} className="card p-4 mb-6 grid md:grid-cols-5 gap-3 items-end">
        <div className="md:col-span-2"><label className="label">Policy name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">Duration (months)</label><input className="input" type="number" min={1} value={form.duration_months} onChange={(e) => setForm({ ...form, duration_months: Number(e.target.value) })} /></div>
        <div><label className="label">Start basis</label><select className="input" value={form.start_basis} onChange={(e) => setForm({ ...form, start_basis: e.target.value })}>
          <option value="invoice_date">Invoice date</option><option value="registration_date">Registration date</option><option value="mfg_date">Manufacturing date</option></select></div>
        <button className="btn-primary">Create policy</button>
      </form>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-4"><h3 className="font-semibold text-navy mb-3">Policies</h3>
          {policies.length === 0 ? <p className="text-sm text-slate-500">No policies.</p> : <ul className="text-sm space-y-2">{policies.map((p) => (
            <li key={p.id} className="flex justify-between border-b border-slate-100 pb-2"><span className="font-medium">{p.name} · {p.duration_months}m</span><span className="text-slate-500 text-xs">{p.start_basis.replace(/_/g, " ")}</span></li>))}</ul>}
        </div>
        <div className="card p-4"><h3 className="font-semibold text-navy mb-3">Registrations</h3>
          {regs.length === 0 ? <p className="text-sm text-slate-500">No registrations.</p> : <ul className="text-sm space-y-2">{regs.map((r) => (
            <li key={r.id} className="flex justify-between items-center border-b border-slate-100 pb-2"><span><b>{r.serial_no}</b> <span className="text-slate-500 text-xs">· {r.model_name}</span></span><button className="link text-xs" onClick={() => check(r.id)}>Check entitlement</button></li>))}</ul>}
        </div>
      </div>
      {ent && <div className="card p-4 mt-4 text-sm"><b>Entitlement:</b> <StatusBadge status={ent.status} /> {ent.expires_on && <span> · expires {ent.expires_on}</span>}
        {ent.components?.length > 0 && <ul className="mt-2 space-y-1">{ent.components.map((c: any) => <li key={c.component} className="flex items-center gap-2">{c.component}: {c.expires_on} <StatusBadge status={c.status} /></li>)}</ul>}</div>}
      {showReg && (
        <Modal title="Register product" onClose={() => setShowReg(false)}>
          <form onSubmit={addReg} className="space-y-3">
            <div><label className="label">Product serial</label>
              <select className="input" required value={rform.product_unit} onChange={(e) => setRform({ ...rform, product_unit: e.target.value })}>
                <option value="">Select serial</option>{units.map((u) => <option key={u.id} value={u.id}>{u.serial_no} · {u.model_name}</option>)}
              </select></div>
            <div><label className="label">Customer</label>
              <select className="input" value={rform.customer} onChange={(e) => setRform({ ...rform, customer: e.target.value })}>
                <option value="">None</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
              </select></div>
            <div><label className="label">Policy</label>
              <select className="input" value={rform.policy} onChange={(e) => setRform({ ...rform, policy: e.target.value })}>
                <option value="">None</option>{policies.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select></div>
            <div><label className="label">Invoice date</label><input className="input" type="date" value={rform.invoice_date} onChange={(e) => setRform({ ...rform, invoice_date: e.target.value })} /></div>
            <button className="btn-primary w-full">Register</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
