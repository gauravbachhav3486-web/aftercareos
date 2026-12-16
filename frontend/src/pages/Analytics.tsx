import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { api, downloadCsv } from "../api";
import { PageTitle, Loading, ErrorBox, StatCard } from "../components/ui";

export default function Analytics() {
  const [data, setData] = useState<any>(null); const [err, setErr] = useState("");
  const [start, setStart] = useState(""); const [end, setEnd] = useState("");
  function load() {
    const qs = new URLSearchParams(); if (start) qs.set("start", start); if (end) qs.set("end", end);
    api(`/analytics/overview/?${qs}`).then(setData).catch((e) => setErr(e.message));
  }
  useEffect(() => { load(); }, []);
  if (err) return <ErrorBox msg={err} />;
  if (!data) return <Loading />;
  const chart = (data.requests_by_status || []).map((r: any) => ({ status: r.status.replace(/_/g, " "), count: r.count }));
  const trend = data.monthly_trend || [];
  return (
    <div>
      <PageTitle title="Analytics & reports" sub="Every number is a live database query — no placeholder data."
        actions={<>
          <button className="btn-ghost" onClick={() => downloadCsv("/analytics/export/?type=requests", "requests.csv")}><Download size={15} /> Requests CSV</button>
          <button className="btn-ghost" onClick={() => downloadCsv("/analytics/export/?type=claims", "claims.csv")}><Download size={15} /> Claims CSV</button>
          <button className="btn-ghost" onClick={() => downloadCsv("/analytics/export/?type=warranties", "warranties.csv")}><Download size={15} /> Warranties CSV</button>
        </>} />
      <div className="card p-4 mb-6 flex flex-wrap items-end gap-3">
        <div><label className="label">From</label><input className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
        <div><label className="label">To</label><input className="input" type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
        <button className="btn-primary" onClick={load}>Apply filter</button>
        {(start || end) && <button className="btn-ghost" onClick={() => { setStart(""); setEnd(""); setTimeout(load, 0); }}>Clear</button>}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Total products" value={data.total_products} />
        <StatCard label="Active warranties" value={data.active_warranties} />
        <StatCard label="Open requests" value={data.open_requests} />
        <StatCard label="Avg resolution (days)" value={data.avg_resolution_days ?? "—"} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Claim approval rate" value={data.approved_claims + data.rejected_claims ? `${Math.round((data.approved_claims / (data.approved_claims + data.rejected_claims)) * 100)}%` : "—"} hint={`${data.approved_claims} approved · ${data.rejected_claims} rejected`} />
        <StatCard label="Completed repairs" value={data.completed_repairs} />
        <StatCard label="Total requests" value={data.total_requests} />
        <StatCard label="Expired warranties" value={data.expired_warranties} />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Requests by status</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} /><XAxis dataKey="status" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="count" fill="#16A6A1" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Monthly trend</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="requests" name="Requests" stroke="#16A6A1" strokeWidth={2} /><Line type="monotone" dataKey="repairs" name="Repairs" stroke="#142D4E" strokeWidth={2} /></LineChart></ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Technician workload</h3>
          {(data.technician_workload || []).length === 0 ? <p className="text-sm text-slate-500">No technicians yet.</p> : (
            <table className="w-full text-sm"><thead><tr><th className="th">Technician</th><th className="th">Assigned</th><th className="th">Completed</th></tr></thead>
              <tbody>{data.technician_workload.map((t: any) => <tr key={t.id} className="border-t border-slate-100"><td className="td">{t.name}</td><td className="td">{t.assigned}</td><td className="td">{t.completed}</td></tr>)}</tbody></table>
          )}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Dealer performance</h3>
          {(data.dealer_performance || []).length === 0 ? <p className="text-sm text-slate-500">No dealers yet.</p> : (
            <table className="w-full text-sm"><thead><tr><th className="th">Dealer</th><th className="th">Territory</th><th className="th">Registrations</th><th className="th">Requests</th></tr></thead>
              <tbody>{data.dealer_performance.map((d: any) => <tr key={d.id} className="border-t border-slate-100"><td className="td">{d.name}</td><td className="td text-slate-500">{d.territory || "—"}</td><td className="td">{d.registrations}</td><td className="td">{d.requests}</td></tr>)}</tbody></table>
          )}
        </div>
      </div>
    </div>
  );
}
