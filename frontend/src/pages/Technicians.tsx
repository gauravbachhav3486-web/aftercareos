import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, Modal } from "../components/ui";
import type { Me } from "../types";

export default function Technicians({ me }: { me: Me }) {
  const [rows, setRows] = useState<any[]>([]); const [centres, setCentres] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", skills: "", service_centre: "" });
  const isAdmin = ["org_owner", "org_admin"].includes(me.role);
  async function load() {
    setLoading(true);
    try {
      const [t, c] = await Promise.all([api("/technicians/"), api("/service-centres/")]);
      setRows(t.results || t); setCentres(c.results || c);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/technicians/", { method: "POST", body: JSON.stringify({ ...f, service_centre: f.service_centre ? Number(f.service_centre) : null }) }); setShow(false); setF({ name: "", phone: "", skills: "", service_centre: "" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Technicians" sub="Field technicians and service partners."
        actions={isAdmin ? <button className="btn-primary" onClick={() => setShow(true)}><Plus size={15} /> Add technician</button> : undefined} />
      {err && <ErrorBox msg={err} />}
      {rows.length === 0 ? <Empty text="No technicians yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full">
          <thead className="bg-canvas"><tr><th className="th">Name</th><th className="th">Phone</th><th className="th">Skills</th><th className="th">Service centre</th><th className="th">Status</th></tr></thead>
          <tbody>{rows.map((t) => (
            <tr key={t.id} className="border-t border-slate-100"><td className="td font-medium">{t.name}</td><td className="td">{t.phone || "—"}</td><td className="td text-slate-500">{t.skills || "—"}</td><td className="td">{t.service_centre_name || "—"}</td><td className="td">{t.is_active ? "Active" : "Inactive"}</td></tr>
          ))}</tbody>
        </table></div>
      )}
      {show && (
        <Modal title="Add technician" onClose={() => setShow(false)}>
          <form onSubmit={add} className="space-y-3">
            <div><label className="label">Name</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label">Phone</label><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
            <div><label className="label">Skills</label><input className="input" value={f.skills} onChange={(e) => setF({ ...f, skills: e.target.value })} placeholder="e.g. RO, motor, electrical" /></div>
            <div><label className="label">Service centre</label>
              <select className="input" value={f.service_centre} onChange={(e) => setF({ ...f, service_centre: e.target.value })}>
                <option value="">None</option>{centres.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
            <button className="btn-primary w-full">Save technician</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
