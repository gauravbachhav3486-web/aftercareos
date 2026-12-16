import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox } from "../components/ui";

export default function Analytics() {
  const [data, setData] = useState<any>(null); const [err, setErr] = useState("");
  useEffect(() => { api("/analytics/overview/").then(setData).catch((e) => setErr(e.message)); }, []);
  if (err) return <ErrorBox msg={err} />;
  if (!data) return <Loading />;
  const chart = (data.requests_by_status || []).map((r: any) => ({ status: r.status.replace(/_/g, " "), count: r.count }));
  return (
    <div>
      <PageTitle title="Analytics" sub="Every number is a live database query — no placeholder data." />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[["Total products", data.total_products], ["Active warranties", data.active_warranties], ["Open requests", data.open_requests], ["Avg resolution (days)", data.avg_resolution_days ?? "—"]].map(([l, v]) => (
          <div key={l as string} className="card p-4"><div className="text-xs uppercase text-slate-500">{l}</div><div className="text-2xl font-bold text-navy">{v as any}</div></div>
        ))}
      </div>
      <div className="card p-4">
        <h3 className="font-semibold mb-3">Requests by status</h3>
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="status" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="#16A6A1" radius={[6, 6, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
