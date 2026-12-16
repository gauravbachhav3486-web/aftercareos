import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Empty, StatusBadge, Modal } from "../components/ui";

export default function MyProducts() {
  const [rows, setRows] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false); const [f, setF] = useState({ serial_no: "", invoice_date: "" });
  async function load() {
    setLoading(true);
    try { setRows(await api("/public/portal/products/")); } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/public/portal/register-product/", { method: "POST", body: JSON.stringify(f) }); setShow(false); setF({ serial_no: "", invoice_date: "" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="My products" sub="Register a serial number and see your warranty status."
        actions={<button className="btn-primary" onClick={() => setShow(true)}><Plus size={15} /> Register product</button>} />
      {err && <ErrorBox msg={err} />}
      {rows.length === 0 ? <Empty text="No products registered yet." /> : (
        <div className="grid md:grid-cols-2 gap-4">
          {rows.map((p) => (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between gap-2">
                <div><div className="font-semibold text-navy">{p.model}</div><div className="text-xs text-slate-500">{p.serial_no}</div></div>
                <StatusBadge status={p.warranty_status} />
              </div>
              {p.expires_on && <div className="text-sm text-slate-600 mt-2">Warranty expires on <b>{p.expires_on}</b></div>}
              {p.components?.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs">{p.components.map((c: any) => (
                  <li key={c.component} className="flex justify-between"><span>{c.component}</span><span className="text-slate-500">{c.expires_on} · {c.status}</span></li>
                ))}</ul>
              )}
            </div>
          ))}
        </div>
      )}
      {show && (
        <Modal title="Register product" onClose={() => setShow(false)}>
          <form onSubmit={add} className="space-y-3">
            <div><label className="label">Serial number</label><input className="input" required value={f.serial_no} onChange={(e) => setF({ ...f, serial_no: e.target.value })} placeholder="e.g. AP-2026-0001" /></div>
            <div><label className="label">Invoice date (optional)</label><input className="input" type="date" value={f.invoice_date} onChange={(e) => setF({ ...f, invoice_date: e.target.value })} /></div>
            <button className="btn-primary w-full">Register</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
