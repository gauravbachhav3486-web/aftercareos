import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, StatusBadge } from "../components/ui";

export default function Warranty() {
  const [policies, setPolicies] = useState<any[]>([]); const [regs, setRegs] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", duration_months: 12, start_basis: "invoice_date" });
  const [ent, setEnt] = useState<any>(null);
  async function load() {
    setLoading(true);
    try { const [p, r] = await Promise.all([api("/warranty-policies/"), api("/registrations/")]); setPolicies(p.results || p); setRegs(r.results || r); }
    catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/warranty-policies/", { method: "POST", body: JSON.stringify({ ...form, duration_months: Number(form.duration_months) }) }); setForm({ name: "", duration_months: 12, start_basis: "invoice_date" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  async function check(id: number) { try { setEnt(await api(`/registrations/${id}/entitlement/`)); } catch (e: any) { setErr(e.message); } }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Warranty" sub="Configurable policies and component rules. Entitlement is computed deterministically." />
      {err && <ErrorBox msg={err} />}
      <form onSubmit={add} className="card p-4 mb-6 grid md:grid-cols-4 gap-3 items-end">
        <div><label className="label">Policy name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">Duration (months)</label><input className="input" type="number" min={1} value={form.duration_months} onChange={(e) => setForm({ ...form, duration_months: Number(e.target.value) })} /></div>
        <div><label className="label">Start basis</label><select className="input" value={form.start_basis} onChange={(e) => setForm({ ...form, start_basis: e.target.value })}>
          <option value="invoice_date">Invoice date</option><option value="registration_date">Registration date</option><option value="mfg_date">Manufacturing date</option></select></div>
        <button className="btn-primary">Create policy</button>
      </form>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-4"><h3 className="font-semibold mb-2">Policies</h3>
          {policies.length === 0 ? <p className="text-sm text-slate-500">No policies.</p> : <ul className="text-sm space-y-2">{policies.map((p) => (
            <li key={p.id} className="flex justify-between border-b border-slate-100 pb-2"><span>{p.name} · {p.duration_months}m</span><span className="text-slate-500">{p.start_basis}</span></li>))}</ul>}
        </div>
        <div className="card p-4"><h3 className="font-semibold mb-2">Registrations</h3>
          {regs.length === 0 ? <p className="text-sm text-slate-500">No registrations.</p> : <ul className="text-sm space-y-2">{regs.map((r) => (
            <li key={r.id} className="flex justify-between items-center border-b border-slate-100 pb-2"><span>{r.serial_no} · {r.model_name}</span><button className="text-teal text-xs" onClick={() => check(r.id)}>Check entitlement</button></li>))}</ul>}
        </div>
      </div>
      {ent && <div className="card p-4 mt-4 text-sm"><b>Entitlement:</b> <StatusBadge status={ent.status} /> {ent.expires_on && <span> · expires {ent.expires_on}</span>}
        {ent.components?.length > 0 && <ul className="mt-2">{ent.components.map((c: any) => <li key={c.component}>{c.component}: {c.expires_on} <StatusBadge status={c.status} /></li>)}</ul>}</div>}
    </div>
  );
}
