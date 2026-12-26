import { useEffect, useState } from "react";
import { api, downloadCsv } from "../api";
import { PageTitle, Loading, ErrorBox, StatCard, Modal } from "../components/ui";

const TABS = [
  { key: "dashboard", label: "Audit Dashboard" },
  { key: "transactions", label: "Verified Payments" },
  { key: "requests", label: "Payment Requests" },
  { key: "settings", label: "Payment Settings" },
  { key: "audit", label: "Audit Logs" },
];

export default function Payments() {
  const [tab, setTab] = useState("dashboard");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);
  const [txns, setTxns] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [auditEvents, setAuditEvents] = useState<any[]>([]);
  const [filters, setFilters] = useState({ date_from: "", date_to: "", method: "", q: "" });
  const [detail, setDetail] = useState<any>(null);
  const [showAccount, setShowAccount] = useState(false);
  const [showRequest, setShowRequest] = useState(false);
  const [form, setForm] = useState<any>({ provider: "upi", label: "", upi_id: "", is_default: false });
  const [reqForm, setReqForm] = useState<any>({ amount: "", purpose: "", customer_name: "" });

  async function load() {
    setLoading(true); setErr("");
    try {
      const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as any).toString();
      const [s, t, a, r, au] = await Promise.all([
        api(`/payments/transactions/summary/?${qs}`),
        api(`/payments/transactions/?${qs}`),
        api("/payments/payment-accounts/"),
        api("/payments/payment-requests/"),
        api("/payments/audit-events/"),
      ]);
      setSummary(s); setTxns(t.results || t); setAccounts(a.results || a);
      setRequests(r.results || r); setAuditEvents(au.results || au);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [filters]);

  async function saveAccount() {
    setErr("");
    try {
      const fd = new FormData();
      fd.append("provider", form.provider); fd.append("label", form.label);
      fd.append("upi_id", form.upi_id); fd.append("is_default", form.is_default ? "true" : "false");
      if (form.qr_image) fd.append("qr_image", form.qr_image);
      await api("/payments/payment-accounts/", { method: "POST", body: fd });
      setShowAccount(false); setForm({ provider: "upi", label: "", upi_id: "", is_default: false }); load();
    } catch (e: any) { setErr(e.message); }
  }
  async function createRequest() {
    setErr("");
    try {
      await api("/payments/payment-requests/", { method: "POST", body: JSON.stringify({
        amount: reqForm.amount || null, purpose: reqForm.purpose, customer_name: reqForm.customer_name }) });
      setShowRequest(false); setReqForm({ amount: "", purpose: "", customer_name: "" }); load();
    } catch (e: any) { setErr(e.message); }
  }
  async function openDetail(id: number) {
    try { setDetail(await api(`/payments/transactions/${id}/receipt/`)); } catch (e: any) { setErr(e.message); }
  }

  if (loading && !summary) return <Loading />;
  return (
    <div>
      <PageTitle title="Payments & Audit" sub="Only provider-verified successful payments appear here. No commission is deducted on direct UPI collections."
        actions={<>
          <button className="btn-ghost" onClick={() => downloadCsv("/payments/transactions/export/", "verified-payments.csv")}>Export CSV</button>
          <button className="btn-primary" onClick={() => setShowRequest(true)}>New payment request</button>
        </>} />
      {err && <ErrorBox msg={err} />}
      <div className="flex flex-wrap gap-2 mb-5">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${tab === t.key ? "bg-teal text-white" : "bg-white border border-slate-200 text-slate-600 hover:text-navy"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "dashboard" && summary && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total verified payments" value={summary.total_verified_payments} />
            <StatCard label="Total amount received" value={`₹${Number(summary.total_amount_received).toLocaleString("en-IN")}`} tone="navy" />
            <StatCard label="Today's collections" value={`₹${Number(summary.today_collections).toLocaleString("en-IN")}`} />
            <StatCard label="This month's collections" value={`₹${Number(summary.month_collections).toLocaleString("en-IN")}`} />
            <StatCard label="Average transaction" value={`₹${Number(summary.average_transaction_amount).toLocaleString("en-IN")}`} />
          </div>
          <div className="card p-4">
            <h3 className="font-semibold text-navy mb-3">Payment method breakdown</h3>
            {summary.by_method.length === 0 ? <p className="text-sm text-slate-500">No verified payments yet.</p> : (
              <table className="w-full text-sm"><thead><tr><th className="th">Method</th><th className="th">Transactions</th><th className="th">Amount</th></tr></thead>
                <tbody>{summary.by_method.map((m: any) => (
                  <tr key={m.method} className="border-t border-slate-100"><td className="td">{m.method}</td><td className="td">{m.count}</td><td className="td">₹{Number(m.total).toLocaleString("en-IN")}</td></tr>
                ))}</tbody></table>
            )}
          </div>
        </>
      )}

      {tab === "transactions" && (
        <>
          <div className="card p-4 mb-4 grid sm:grid-cols-4 gap-3">
            <input className="input" type="date" value={filters.date_from} onChange={(e) => setFilters({ ...filters, date_from: e.target.value })} />
            <input className="input" type="date" value={filters.date_to} onChange={(e) => setFilters({ ...filters, date_to: e.target.value })} />
            <input className="input" placeholder="Method (UPI)" value={filters.method} onChange={(e) => setFilters({ ...filters, method: e.target.value })} />
            <input className="input" placeholder="Transaction ID / UTR" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
          </div>
          <div className="card p-4 overflow-x-auto">
            {txns.length === 0 ? <p className="text-sm text-slate-500">No verified payments yet.</p> : (
              <table className="w-full text-sm">
                <thead><tr><th className="th">Transaction ID</th><th className="th">UTR</th><th className="th">Amount</th><th className="th">Payer</th><th className="th">Method</th><th className="th">Paid at</th><th className="th">Verified</th><th className="th"></th></tr></thead>
                <tbody>{txns.map((t) => (
                  <tr key={t.id} className="border-t border-slate-100">
                    <td className="td font-mono text-xs">{t.transaction_id}</td><td className="td font-mono text-xs">{t.utr}</td>
                    <td className="td font-semibold">₹{Number(t.amount).toLocaleString("en-IN")}</td>
                    <td className="td">{t.payer_name || "—"}</td><td className="td">{t.method}</td>
                    <td className="td text-slate-500">{new Date(t.paid_at).toLocaleString()}</td>
                    <td className="td text-slate-500">{t.verification_source}</td>
                    <td className="td"><button className="link text-xs" onClick={() => openDetail(t.id)}>Receipt</button></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        </>
      )}

      {tab === "requests" && (
        <div className="card p-4 overflow-x-auto">
          {requests.length === 0 ? <p className="text-sm text-slate-500">No payment requests yet.</p> : (
            <table className="w-full text-sm"><thead><tr><th className="th">Reference</th><th className="th">Amount</th><th className="th">Purpose</th><th className="th">Status</th><th className="th">Created</th></tr></thead>
              <tbody>{requests.map((r) => (
                <tr key={r.id} className="border-t border-slate-100"><td className="td font-mono text-xs">{r.reference}</td>
                  <td className="td">{r.amount ? `₹${Number(r.amount).toLocaleString("en-IN")}` : "Open amount"}</td>
                  <td className="td">{r.purpose || "—"}</td><td className="td">{r.status}</td>
                  <td className="td text-slate-500">{new Date(r.created_at).toLocaleString()}</td></tr>
              ))}</tbody></table>
          )}
        </div>
      )}

      {tab === "settings" && (
        <>
          <div className="flex justify-end mb-3"><button className="btn-primary" onClick={() => setShowAccount(true)}>Add payment account</button></div>
          <div className="grid md:grid-cols-2 gap-4">
            {accounts.map((a) => (
              <div key={a.id} className="card p-4 flex gap-4">
                {a.qr_url ? <img src={a.qr_url} alt="QR" className="h-24 w-24 object-contain border border-slate-200 rounded-lg" /> : <div className="h-24 w-24 grid place-items-center bg-slate-100 rounded-lg text-xs text-slate-400">No QR</div>}
                <div className="min-w-0">
                  <div className="font-semibold text-navy">{a.label} {a.is_default && <span className="badge bg-teal/10 text-teal ml-1">Default</span>}</div>
                  <div className="text-xs text-slate-500">{a.provider} · {a.upi_id || "no UPI ID"}</div>
                  <div className="text-xs text-slate-500 mt-1">{a.is_enabled ? "Enabled" : "Disabled"}</div>
                </div>
              </div>
            ))}
            {accounts.length === 0 && <p className="text-sm text-slate-500">No payment accounts configured yet.</p>}
          </div>
        </>
      )}

      {tab === "audit" && (
        <div className="card p-4 overflow-x-auto">
          {auditEvents.length === 0 ? <p className="text-sm text-slate-500">No audit events yet.</p> : (
            <table className="w-full text-sm"><thead><tr><th className="th">When</th><th className="th">Actor</th><th className="th">Action</th><th className="th">Reference</th><th className="th">Hash</th></tr></thead>
              <tbody>{auditEvents.map((e) => (
                <tr key={e.id} className="border-t border-slate-100"><td className="td text-slate-500">{new Date(e.created_at).toLocaleString()}</td>
                  <td className="td">{e.actor_email || "system"}</td><td className="td">{e.action}</td>
                  <td className="td font-mono text-xs">{e.transaction_ref || e.entity_id}</td>
                  <td className="td font-mono text-[10px] text-slate-400">{e.entry_hash.slice(0, 12)}</td></tr>
              ))}</tbody></table>
          )}
        </div>
      )}

      {showAccount && (
        <Modal title="Add payment account" onClose={() => setShowAccount(false)}>
          <div className="space-y-3">
            <select className="input" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })}>
              <option value="phonepe">PhonePe</option><option value="gpay">Google Pay</option>
              <option value="upi">UPI</option><option value="other">Other</option>
            </select>
            <input className="input" placeholder="Label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
            <input className="input" placeholder="UPI ID" value={form.upi_id} onChange={(e) => setForm({ ...form, upi_id: e.target.value })} />
            <input className="input" type="file" accept="image/*" onChange={(e) => setForm({ ...form, qr_image: e.target.files?.[0] })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked })} /> Set as default</label>
            <button className="btn-primary w-full" onClick={saveAccount}>Save</button>
          </div>
        </Modal>
      )}

      {showRequest && (
        <Modal title="New payment request" onClose={() => setShowRequest(false)}>
          <div className="space-y-3">
            <input className="input" placeholder="Amount (blank = open amount)" value={reqForm.amount} onChange={(e) => setReqForm({ ...reqForm, amount: e.target.value })} />
            <input className="input" placeholder="Purpose" value={reqForm.purpose} onChange={(e) => setReqForm({ ...reqForm, purpose: e.target.value })} />
            <input className="input" placeholder="Customer name" value={reqForm.customer_name} onChange={(e) => setReqForm({ ...reqForm, customer_name: e.target.value })} />
            <button className="btn-primary w-full" onClick={createRequest}>Create</button>
          </div>
        </Modal>
      )}

      {detail && (
        <Modal title={`Receipt ${detail.receipt_no}`} onClose={() => setDetail(null)}>
          <div className="text-sm space-y-1">
            <div><span className="label">Transaction</span> {detail.transaction.transaction_id}</div>
            <div><span className="label">UTR</span> {detail.transaction.utr}</div>
            <div><span className="label">Amount</span> ₹{Number(detail.transaction.amount).toLocaleString("en-IN")}</div>
            <div><span className="label">Payer</span> {detail.transaction.payer_name || "—"}</div>
            <div><span className="label">Receiver</span> {detail.transaction.receiver_name}</div>
            <div><span className="label">Method</span> {detail.transaction.method}</div>
            <div><span className="label">Paid at</span> {new Date(detail.transaction.paid_at).toLocaleString()}</div>
            <div><span className="label">Verified</span> {new Date(detail.transaction.verified_at).toLocaleString()} ({detail.transaction.verification_source})</div>
            <div><span className="label">Status</span> {detail.transaction.status}</div>
            <button className="btn-ghost w-full mt-3" onClick={() => window.print()}>Print receipt</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
