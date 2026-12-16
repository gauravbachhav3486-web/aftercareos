import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Modal, StatusBadge } from "../components/ui";
import type { Me } from "../types";

export default function Network({ me }: { me: Me }) {
  const [dealers, setDealers] = useState<any[]>([]); const [centres, setCentres] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [show, setShow] = useState<"" | "dealer" | "centre">("");
  const [df, setDf] = useState({ name: "", contact: "", phone: "", territory: "" });
  const [cf, setCf] = useState({ name: "", address: "", phone: "", service_regions: "", capacity_per_day: 5 });
  const isAdmin = ["org_owner", "org_admin"].includes(me.role);

  async function load() {
    setLoading(true);
    try {
      const [d, c] = await Promise.all([api("/dealers/"), api("/service-centres/")]);
      setDealers(d.results || d); setCentres(c.results || c);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function addDealer(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/dealers/", { method: "POST", body: JSON.stringify(df) }); setShow(""); setDf({ name: "", contact: "", phone: "", territory: "" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  async function addCentre(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/service-centres/", { method: "POST", body: JSON.stringify({ ...cf, capacity_per_day: Number(cf.capacity_per_day) }) }); setShow(""); setCf({ name: "", address: "", phone: "", service_regions: "", capacity_per_day: 5 }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Dealers & service centres" sub="The service network behind every request." />
      {err && <ErrorBox msg={err} />}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-navy">Dealers</h3>
            {isAdmin && <button className="btn-ghost text-xs" onClick={() => setShow("dealer")}><Plus size={13} /> Add dealer</button>}
          </div>
          {dealers.length === 0 ? <p className="text-sm text-slate-500">No dealers yet.</p> : (
            <ul className="divide-y divide-slate-100">{dealers.map((d) => (
              <li key={d.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <div><div className="font-medium text-navy">{d.name}</div><div className="text-xs text-slate-500">{d.territory || "—"} · {d.contact || d.phone || "—"}</div></div>
                <StatusBadge status={d.verification_status} />
              </li>
            ))}</ul>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-navy">Service centres</h3>
            {isAdmin && <button className="btn-ghost text-xs" onClick={() => setShow("centre")}><Plus size={13} /> Add centre</button>}
          </div>
          {centres.length === 0 ? <p className="text-sm text-slate-500">No service centres yet.</p> : (
            <ul className="divide-y divide-slate-100">{centres.map((c) => (
              <li key={c.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <div><div className="font-medium text-navy">{c.name}</div><div className="text-xs text-slate-500">{c.service_regions || "—"} · capacity {c.capacity_per_day}/day</div></div>
                <StatusBadge status={c.verification_status} />
              </li>
            ))}</ul>
          )}
        </div>
      </div>
      {show === "dealer" && (
        <Modal title="Add dealer" onClose={() => setShow("")}>
          <form onSubmit={addDealer} className="space-y-3">
            <div><label className="label">Dealer name</label><input className="input" required value={df.name} onChange={(e) => setDf({ ...df, name: e.target.value })} /></div>
            <div><label className="label">Contact person / email</label><input className="input" value={df.contact} onChange={(e) => setDf({ ...df, contact: e.target.value })} /></div>
            <div><label className="label">Phone</label><input className="input" value={df.phone} onChange={(e) => setDf({ ...df, phone: e.target.value })} /></div>
            <div><label className="label">Territory</label><input className="input" value={df.territory} onChange={(e) => setDf({ ...df, territory: e.target.value })} /></div>
            <button className="btn-primary w-full">Save dealer</button>
          </form>
        </Modal>
      )}
      {show === "centre" && (
        <Modal title="Add service centre" onClose={() => setShow("")}>
          <form onSubmit={addCentre} className="space-y-3">
            <div><label className="label">Centre name</label><input className="input" required value={cf.name} onChange={(e) => setCf({ ...cf, name: e.target.value })} /></div>
            <div><label className="label">Address</label><textarea className="input" rows={2} value={cf.address} onChange={(e) => setCf({ ...cf, address: e.target.value })} /></div>
            <div><label className="label">Phone</label><input className="input" value={cf.phone} onChange={(e) => setCf({ ...cf, phone: e.target.value })} /></div>
            <div><label className="label">Service regions</label><input className="input" value={cf.service_regions} onChange={(e) => setCf({ ...cf, service_regions: e.target.value })} /></div>
            <div><label className="label">Capacity per day</label><input className="input" type="number" min={1} value={cf.capacity_per_day} onChange={(e) => setCf({ ...cf, capacity_per_day: Number(e.target.value) })} /></div>
            <button className="btn-primary w-full">Save centre</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
