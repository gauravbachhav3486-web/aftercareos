import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, StatusBadge } from "../components/ui";

export default function Billing() {
  const [plans, setPlans] = useState<any[]>([]); const [sub, setSub] = useState<any>(null); const [invoices, setInvoices] = useState<any[]>([]);
  const [usage, setUsage] = useState<any>(null);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try {
      const [p, s, i, u] = await Promise.all([api("/plans/"), api("/subscription/"), api("/invoices/"), api("/subscription/usage/")]);
      setPlans(p.results || p); setSub((s.results || s)[0] || null); setInvoices(i.results || i); setUsage(u);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function choose(planId: number, cycle: string) {
    setErr("");
    try { await api("/subscription/change_plan/", { method: "POST", body: JSON.stringify({ plan: planId, billing_cycle: cycle }) }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  async function pay(id: number) {
    try { await api(`/invoices/${id}/simulate_payment/`, { method: "POST" }); load(); } catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Subscription & billing" sub="Simulated billing only — no real payment gateway is connected." />
      {err && <ErrorBox msg={err} />}
      {usage && (
        <div className="card p-4 mb-6 grid sm:grid-cols-3 gap-4 text-sm">
          <div><div className="label">Current plan</div><div className="font-semibold text-navy">{usage.plan || "None"}</div></div>
          <div><div className="label">Users</div><div className="font-semibold text-navy">{usage.users} / {usage.user_limit}</div></div>
          <div><div className="label">Requests this month</div><div className="font-semibold text-navy">{usage.requests_this_month} / {usage.request_limit}</div></div>
        </div>
      )}
      <div className="grid md:grid-cols-3 gap-4">
        {plans.map((p) => (
          <div key={p.id} className={`card p-5 ${sub?.plan === p.id ? "ring-2 ring-teal" : ""}`}>
            <div className="flex items-center justify-between"><h3 className="font-bold text-navy">{p.name}</h3>{sub?.plan === p.id && <span className="badge bg-teal/10 text-teal">Current</span>}</div>
            <div className="text-3xl font-bold text-navy mt-2">₹{Number(p.price_monthly).toFixed(0)}<span className="text-sm font-normal text-slate-500">/month</span></div>
            <div className="text-xs text-slate-500">₹{Number(p.price_annual).toFixed(0)}/year · {p.user_limit} users · {p.request_limit} requests/mo</div>
            <ul className="text-sm mt-3 space-y-1">{(p.features || []).map((f: string) => <li key={f}>✓ {f}</li>)}</ul>
            <button className="btn-primary w-full mt-4" onClick={() => choose(p.id, "monthly")}>Choose monthly</button>
            <button className="btn-ghost w-full mt-2" onClick={() => choose(p.id, "annual")}>Choose annual</button>
          </div>
        ))}
      </div>
      <div className="card p-4 mt-6 overflow-x-auto">
        <h3 className="font-semibold text-navy mb-2">Invoices</h3>
        {invoices.length === 0 ? <p className="text-sm text-slate-500">No invoices yet.</p> : (
          <table className="w-full text-sm"><thead><tr><th className="th">Amount</th><th className="th">Status</th><th className="th">Label</th><th className="th">Issued</th><th className="th"></th></tr></thead>
            <tbody>{invoices.map((i) => (
              <tr key={i.id} className="border-t border-slate-100"><td className="td">₹{i.amount}</td><td className="td"><StatusBadge status={i.status} /></td>
                <td className="td text-amber-700 text-xs">{i.label}</td><td className="td text-slate-500">{new Date(i.issued_at).toLocaleDateString()}</td>
                <td className="td">{i.status !== "paid" && <button className="link text-xs" onClick={() => pay(i.id)}>Simulate payment</button>}</td></tr>
            ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
