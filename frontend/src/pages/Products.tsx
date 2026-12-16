import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Empty } from "../components/ui";

export default function Products() {
  const [units, setUnits] = useState<any[]>([]); const [models, setModels] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ model: "", serial_no: "" });
  const [msg, setMsg] = useState("");
  async function load() {
    setLoading(true);
    try {
      const [u, m] = await Promise.all([api("/product-units/"), api("/product-models/")]);
      setUnits(u.results || u); setModels(m.results || m);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setMsg(""); setErr("");
    try { await api("/product-units/", { method: "POST", body: JSON.stringify({ model: Number(form.model), serial_no: form.serial_no }) }); setForm({ ...form, serial_no: "" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Products" sub="Catalogue, models and serial numbers. Duplicate serials are rejected per organization." />
      {err && <ErrorBox msg={err} />}
      <form onSubmit={add} className="card p-4 mb-6 grid md:grid-cols-3 gap-3 items-end">
        <div><label className="label">Model</label>
          <select className="input" required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })}>
            <option value="">Select model</option>{models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select></div>
        <div><label className="label">Serial number</label><input className="input" required value={form.serial_no} onChange={(e) => setForm({ ...form, serial_no: e.target.value })} /></div>
        <button className="btn-primary">Add serial</button>
      </form>
      {units.length === 0 ? <Empty text="No product units yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-canvas text-left text-slate-500"><tr><th className="p-3">Serial</th><th className="p-3">Model</th><th className="p-3">Status</th><th className="p-3">Created</th></tr></thead>
          <tbody>{units.map((u) => <tr key={u.id} className="border-t border-slate-100"><td className="p-3 font-medium">{u.serial_no}</td><td className="p-3">{u.model_name}</td><td className="p-3">{u.status}</td><td className="p-3 text-slate-500">{new Date(u.created_at).toLocaleDateString()}</td></tr>)}</tbody>
        </table></div>
      )}
    </div>
  );
}
