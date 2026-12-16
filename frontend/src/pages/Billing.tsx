import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox } from "../components/ui";

export default function Billing() {
  const [plans, setPlans] = useState<any[]>([]); const [sub, setSub] = useState<any>(null); const [invoices, setInvoices] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try {
      const [p, s, i] = await Promise.all([api("/plans/"), api("/subscription/"), api("/invoices/")]);
      setPlans(p.results || p); setSub((s.results || s)[0] || null); setInvoices(i.results || i);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function choose(planId: number, cycle: string) {
    try { await api("/subscription/change_plan/", { method: "POST", body: JSON.stringify({ plan: planId, billing_cycle: cycle }) }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Subscription & billing" sub="Simulated billing only — no real payment gateway is connected." />
      {err && <ErrorBox msg={err} />}
      <div className="grid md:grid-cols-3 gap-4">
        {plans.map((p) => (
          <div key={p.id} className={`card p-5 ${sub?.plan === p.id ? "ring-2 ring-teal" : ""}`}>
            <h3 className="font-bold text-navy">{p.name}</h3>
            <div className="text-3xl font-bold mt-2">₹{Number(p.price_monthly).toFixed(0)}<span className="text-sm font-normal text-slate-500">/month</span></div>
            <div className="text-xs text-slate-500">₹{Number(p.price_annual).toFixed(0)}/year · {p.user_limit} users · {p.request_limit} requests/mo</div>
            <ul className="text-sm mt-3 space-y-1">{(p.features || []).map((f: string) => <li key={f}>✓ {f}</li>)}</ul>
            <button className="btn-primary w-full mt-4" onClick={() => choose(p.id, "monthly")}>Choose monthly</button>
            <button className="btn-ghost w-full mt-2" onClick={() => choose(p.id, "annual")}>Choose annual</button>
          </div>
        ))}
      </div>
      <div className="card p-4 mt-6">
        <h3 className="font-semibold mb-2">Invoices</h3>
        {invoices.length === 0 ? <p className="text-sm text-slate-500">No invoices yet.</p> : (
          <table className="w-full text-sm"><thead className="text-left text-slate-500"><tr><th className="p-2">Amount</th><th className="p-2">Status</th><th className="p-2">Label</th></tr></thead>
            <tbody>{invoices.map((i) => <tr key={i.id} className="border-t border-slate-100"><td className="p-2">₹{i.amount}</td><td className="p-2">{i.status}</td><td className="p-2 text-amber-700">{i.label}</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
