import { useEffect, useState } from "react";
import { Plus, Search, Trash2, Download } from "lucide-react";
import { api, downloadCsv } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, Modal } from "../components/ui";

export default function Products() {
  const [units, setUnits] = useState<any[]>([]); const [models, setModels] = useState<any[]>([]); const [cats, setCats] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ model: "", serial_no: "", mfg_date: "" });
  const [showModel, setShowModel] = useState(false);
  const [mform, setMform] = useState({ name: "", sku: "", description: "", category: "" });
  const [cform, setCform] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [u, m, c] = await Promise.all([api("/product-units/"), api("/product-models/"), api("/product-categories/")]);
      setUnits(u.results || u); setModels(m.results || m); setCats(c.results || c);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault(); setMsg(""); setErr("");
    try {
      await api("/product-units/", { method: "POST", body: JSON.stringify({ model: Number(form.model), serial_no: form.serial_no, mfg_date: form.mfg_date || null }) });
      setForm({ ...form, serial_no: "" }); setMsg("Serial added."); load();
    } catch (e: any) { setErr(e.message); }
  }
  async function addModel(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try {
      await api("/product-models/", { method: "POST", body: JSON.stringify({ ...mform, category: mform.category ? Number(mform.category) : null }) });
      setShowModel(false); setMform({ name: "", sku: "", description: "", category: "" }); load();
    } catch (e: any) { setErr(e.message); }
  }
  async function addCat(e: React.FormEvent) {
    e.preventDefault(); if (!cform.trim()) return; setErr("");
    try { await api("/product-categories/", { method: "POST", body: JSON.stringify({ name: cform }) }); setCform(""); load(); } catch (e: any) { setErr(e.message); }
  }
  async function del(id: number) {
    if (!confirm("Delete this serial? This cannot be undone.")) return;
    try { await api(`/product-units/${id}/`, { method: "DELETE" }); load(); } catch (e: any) { setErr(e.message); }
  }
  const filtered = units.filter((u) => !q || u.serial_no.toLowerCase().includes(q.toLowerCase()) || (u.model_name || "").toLowerCase().includes(q.toLowerCase()));
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Products" sub="Catalogue, models and serial numbers. Duplicate serials are rejected per organization."
        actions={<>
          <button className="btn-ghost" onClick={() => downloadCsv("/analytics/export/?type=warranties", "warranties.csv")}><Download size={15} /> Export</button>
          <button className="btn-ghost" onClick={() => setShowModel(true)}><Plus size={15} /> New model</button>
        </>} />
      {err && <ErrorBox msg={err} />}
      {msg && <div className="rounded-lg bg-teal/10 border border-teal/30 text-teal text-sm p-3 mb-4">{msg}</div>}

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <form onSubmit={add} className="card p-4 lg:col-span-2 grid sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2"><label className="label">Model</label>
            <select className="input" required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })}>
              <option value="">Select model</option>{models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select></div>
          <div><label className="label">Serial number</label><input className="input" required value={form.serial_no} onChange={(e) => setForm({ ...form, serial_no: e.target.value })} /></div>
          <button className="btn-primary">Add serial</button>
        </form>
        <form onSubmit={addCat} className="card p-4 flex flex-col justify-end gap-2">
          <div><label className="label">New category</label><input className="input" value={cform} onChange={(e) => setCform(e.target.value)} placeholder="e.g. Water Purifiers" /></div>
          <button className="btn-ghost">Add category</button>
        </form>
      </div>

      <div className="card p-4 mb-4">
        <div className="flex flex-wrap gap-2 mb-3">
          {models.map((m) => <span key={m.id} className="badge bg-slate-100 text-slate-700">{m.name}{m.sku ? ` · ${m.sku}` : ""}</span>)}
          {models.length === 0 && <span className="text-sm text-slate-500">No models yet — create one.</span>}
        </div>
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search serial or model" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? <Empty text="No product units yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full">
          <thead className="bg-canvas"><tr><th className="th">Serial</th><th className="th">Model</th><th className="th">Status</th><th className="th">Mfg date</th><th className="th">Created</th><th className="th"></th></tr></thead>
          <tbody>{filtered.map((u) => (
            <tr key={u.id} className="border-t border-slate-100">
              <td className="td font-medium">{u.serial_no}</td><td className="td">{u.model_name}</td>
              <td className="td capitalize">{u.status}</td><td className="td text-slate-500">{u.mfg_date || "—"}</td>
              <td className="td text-slate-500">{new Date(u.created_at).toLocaleDateString()}</td>
              <td className="td text-right"><button className="text-slate-400 hover:text-red-600" onClick={() => del(u.id)} aria-label="Delete"><Trash2 size={15} /></button></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}

      {showModel && (
        <Modal title="New product model" onClose={() => setShowModel(false)}>
          <form onSubmit={addModel} className="space-y-3">
            <div><label className="label">Model name</label><input className="input" required value={mform.name} onChange={(e) => setMform({ ...mform, name: e.target.value })} /></div>
            <div><label className="label">SKU</label><input className="input" value={mform.sku} onChange={(e) => setMform({ ...mform, sku: e.target.value })} /></div>
            <div><label className="label">Category</label>
              <select className="input" value={mform.category} onChange={(e) => setMform({ ...mform, category: e.target.value })}>
                <option value="">None</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
            <div><label className="label">Description</label><textarea className="input" rows={2} value={mform.description} onChange={(e) => setMform({ ...mform, description: e.target.value })} /></div>
            <button className="btn-primary w-full">Create model</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
