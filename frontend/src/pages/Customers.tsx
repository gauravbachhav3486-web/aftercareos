import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, Modal } from "../components/ui";

export default function Customers() {
  const [rows, setRows] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(""); const [show, setShow] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", email: "", address: "" });
  async function load() {
    setLoading(true);
    try { const r = await api("/customers/"); setRows(r.results || r); } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/customers/", { method: "POST", body: JSON.stringify(f) }); setShow(false); setF({ name: "", phone: "", email: "", address: "" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  const filtered = rows.filter((r) => !q || r.name.toLowerCase().includes(q.toLowerCase()) || r.phone.includes(q) || (r.email || "").toLowerCase().includes(q.toLowerCase()));
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Customers" sub="Registered customers, contact details and service history."
        actions={<button className="btn-primary" onClick={() => setShow(true)}><Plus size={15} /> Add customer</button>} />
      {err && <ErrorBox msg={err} />}
      <div className="relative max-w-sm mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {filtered.length === 0 ? <Empty text="No customers yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full">
          <thead className="bg-canvas"><tr><th className="th">Name</th><th className="th">Phone</th><th className="th">Email</th><th className="th">Address</th><th className="th">Added</th></tr></thead>
          <tbody>{filtered.map((c) => (
            <tr key={c.id} className="border-t border-slate-100"><td className="td font-medium">{c.name}</td><td className="td">{c.phone}</td><td className="td text-slate-500">{c.email || "—"}</td><td className="td text-slate-500">{c.address || "—"}</td><td className="td text-slate-500">{new Date(c.created_at).toLocaleDateString()}</td></tr>
          ))}</tbody>
        </table></div>
      )}
      {show && (
        <Modal title="Add customer" onClose={() => setShow(false)}>
          <form onSubmit={add} className="space-y-3">
            <div><label className="label">Name</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label">Phone</label><input className="input" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
            <div><label className="label">Email</label><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <div><label className="label">Address</label><textarea className="input" rows={2} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></div>
            <button className="btn-primary w-full">Save customer</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
