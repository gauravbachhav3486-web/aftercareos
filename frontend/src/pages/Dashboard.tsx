import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package, Users, ShieldCheck, ClipboardList, FileCheck2, Wrench, Store, Building2, TrendingUp, AlertCircle, CheckCircle2,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar } from "recharts";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, StatCard, StatusBadge } from "../components/ui";
import type { Me } from "../types";

const PIE_COLORS = ["#4169E1", "#20242C", "#f59e0b", "#6366f1", "#ef4444", "#10b981", "#94a3b8"];

function OrgDashboard({ me }: { me: Me }) {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/analytics/overview/").then(setData).catch((e) => setErr(e.message)); }, []);
  if (err) return <ErrorBox msg={err} />;
  if (!data) return <Loading />;
  const statusData = (data.requests_by_status || []).map((r: any) => ({ name: r.status.replace(/_/g, " "), value: r.count }));
  const trend = data.monthly_trend || [];
  return (
    <div>
      <PageTitle title={`Welcome back${me.first_name ? ", " + me.first_name : ""}`} sub={`${me.organization_name} · live numbers from your database`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total products" info="Number of product models in your catalogue. The hint shows serial numbers in the registry." value={data.total_products} hint={`${data.total_units} serials in registry`} icon={<Package size={18} />} />
        <StatCard label="Registered customers" info="Customer records in your organization." value={data.customers} icon={<Users size={18} />} tone="blue" />
        <StatCard label="Active warranties" info="Warranty registrations whose expiry date is in the future. Hint shows expired count." value={data.active_warranties} hint={`${data.expired_warranties} expired`} icon={<ShieldCheck size={18} />} />
        <StatCard label="Service requests" info="Total service requests. Hint shows open requests (not closed, cancelled or rejected)." value={data.total_requests} hint={`${data.open_requests} open`} icon={<ClipboardList size={18} />} tone="amber" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        <StatCard label="Pending claims" info="Warranty claims waiting for a decision." value={data.pending_claims} icon={<FileCheck2 size={18} />} tone="amber" />
        <StatCard label="Completed repairs" info="Repairs with status completed." value={data.completed_repairs} icon={<Wrench size={18} />} />
        <StatCard label="Dealers" info="Dealer records in your organization." value={data.dealers} icon={<Store size={18} />} tone="blue" />
        <StatCard label="Technicians" info="Technician records in your organization." value={data.technicians} icon={<Building2 size={18} />} tone="navy" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-navy">Service overview</h3>
            <span className="text-xs text-slate-500">Last 6 months</span>
          </div>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="gReq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4169E1" stopOpacity={0.3} /><stop offset="100%" stopColor="#4169E1" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE1E8" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="requests" name="Service requests" stroke="#4169E1" fill="url(#gReq)" strokeWidth={2} />
                <Area type="monotone" dataKey="repairs" name="Repairs completed" stroke="#20242C" fill="none" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Request status</h3>
          {statusData.length === 0 ? <p className="text-sm text-slate-500">No requests yet.</p> : (
            <>
              <div style={{ width: "100%", height: 180 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={75} paddingAngle={2}>
                      {statusData.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-2 space-y-1 text-xs">
                {statusData.map((s: any, i: number) => (
                  <li key={s.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 capitalize"><span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />{s.name}</span>
                    <span className="text-slate-500">{s.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-4">
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Warranty status</h3>
          <div className="text-3xl font-bold text-navy">{data.total_products ? Math.round((data.active_warranties / data.total_products) * 100) : 0}%</div>
          <div className="text-xs text-slate-500 mt-1">Active {data.active_warranties} / {data.total_products}</div>
          <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-teal" style={{ width: `${data.total_products ? (data.active_warranties / data.total_products) * 100 : 0}%` }} /></div>
          <Link to="/app/warranty" className="link text-xs mt-3 inline-block">View details →</Link>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Top products</h3>
          {(data.top_products || []).length === 0 ? <p className="text-sm text-slate-500">No registrations yet.</p> : (
            <ul className="space-y-2.5 text-sm">
              {data.top_products.map((p: any) => (
                <li key={p.name}>
                  <div className="flex justify-between text-xs mb-1"><span className="font-medium text-navy">{p.name}</span><span className="text-slate-500">{p.count}</span></div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-teal" style={{ width: `${Math.min(100, (p.count / Math.max(...data.top_products.map((x: any) => x.count))) * 100)}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Recent activity</h3>
          {(data.recent_activity || []).length === 0 ? <p className="text-sm text-slate-500">No activity yet.</p> : (
            <ul className="space-y-2.5 text-xs">
              {data.recent_activity.slice(0, 6).map((a: any) => (
                <li key={a.id} className="flex gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-teal shrink-0" />
                  <div><div className="text-slate-700 font-medium">{a.action.replace(/[._]/g, " ")}</div><div className="text-slate-400">{new Date(a.created_at).toLocaleString()}</div></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-navy text-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-lg">Manage Every Warranty. Simplify Every Service.</h3>
          <p className="text-slate-300 text-sm mt-1">One platform for product warranties, service requests, repairs and more.</p>
        </div>
        <Link to="/app/analytics" className="btn-primary">Open analytics</Link>
      </div>
    </div>
  );
}

function ManagerDashboard({ me }: { me: Me }) {
  const [data, setData] = useState<any>(null);
  const [reqs, setReqs] = useState<any[]>([]);
  const [techs, setTechs] = useState<any[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    Promise.all([api("/analytics/overview/"), api("/service-requests/"), api("/technicians/")])
      .then(([d, r, t]) => { setData(d); setReqs(r.results || r); setTechs(t.results || t); })
      .catch((e) => setErr(e.message));
  }, []);
  if (err) return <ErrorBox msg={err} />;
  if (!data) return <Loading />;
  const statusData = (data.requests_by_status || []).map((r: any) => ({ name: r.status.replace(/_/g, " "), value: r.count }));
  const open = reqs.filter((r) => !["closed", "rejected", "cancelled"].includes(r.status));
  return (
    <div>
      <PageTitle title="Service Manager dashboard" sub={`${me.organization_name} · triage, assign and track every request`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Open requests" info="Requests not in closed, cancelled or rejected status." value={data.open_requests} icon={<ClipboardList size={18} />} tone="amber" />
        <StatCard label="Pending claims" info="Warranty claims waiting for a decision." value={data.pending_claims} icon={<FileCheck2 size={18} />} tone="amber" />
        <StatCard label="In progress" info="Requests in assigned, in_progress, waiting_parts or waiting_customer status." value={reqs.filter((r) => ["assigned", "in_progress", "waiting_parts", "waiting_customer"].includes(r.status)).length} icon={<Wrench size={18} />} tone="blue" />
        <StatCard label="Avg resolution" info="Average days from request creation to resolution, from resolved requests." value={data.avg_resolution_days != null ? `${data.avg_resolution_days}d` : "—"} icon={<TrendingUp size={18} />} />
      </div>
      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Request status</h3>
          {statusData.length === 0 ? <p className="text-sm text-slate-500">No requests yet.</p> : (
            <>
              <div style={{ width: "100%", height: 180 }}>
                <ResponsiveContainer>
                  <PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={75} paddingAngle={2}>
                    {statusData.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie><Tooltip /></PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-2 space-y-1 text-xs">{statusData.map((s: any, i: number) => (
                <li key={s.name} className="flex justify-between"><span className="flex items-center gap-1.5 capitalize"><span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />{s.name}</span><span className="text-slate-500">{s.value}</span></li>
              ))}</ul>
            </>
          )}
        </div>
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-navy">Requests needing attention</h3><Link to="/app/requests" className="link text-xs">View all →</Link></div>
          {open.length === 0 ? <p className="text-sm text-slate-500">Nothing open right now.</p> : (
            <div className="overflow-x-auto"><table className="w-full text-sm">
              <thead><tr><th className="th">Ref</th><th className="th">Serial</th><th className="th">Category</th><th className="th">Status</th><th className="th">Technician</th></tr></thead>
              <tbody>{open.slice(0, 6).map((r) => (
                <tr key={r.id} className="border-t border-slate-100"><td className="td font-medium">{r.ref_no}</td><td className="td">{r.serial_no}</td><td className="td">{r.category}</td><td className="td"><StatusBadge status={r.status} /></td><td className="td text-slate-500">{r.assigned_technician || "Unassigned"}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
      </div>
      <div className="card p-5 mt-4">
        <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-navy">Assigned technicians</h3><Link to="/app/technicians" className="link text-xs">Manage →</Link></div>
        {techs.length === 0 ? <p className="text-sm text-slate-500">No technicians yet.</p> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {techs.map((t) => (
              <div key={t.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                <div className="font-medium text-navy">{t.name}</div>
                <div className="text-xs text-slate-500">{t.service_centre_name || "No centre"} · {t.skills || "General"}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DealerDashboard({ me }: { me: Me }) {
  const [reqs, setReqs] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    Promise.all([api("/service-requests/"), api("/claims/")])
      .then(([r, c]) => { setReqs(r.results || r); setClaims(c.results || c); })
      .catch((e) => setErr(e.message));
  }, []);
  if (err) return <ErrorBox msg={err} />;
  const byStatus: Record<string, number> = {};
  reqs.forEach((r) => { byStatus[r.status] = (byStatus[r.status] || 0) + 1; });
  const chart = Object.entries(byStatus).map(([name, value]) => ({ name: name.replace(/_/g, " "), value }));
  return (
    <div>
      <PageTitle title="Dealer dashboard" sub={`${me.organization_name} · your customers, requests and claims`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="My requests" info="Requests linked to your dealer record." value={reqs.length} icon={<ClipboardList size={18} />} />
        <StatCard label="Open" info="Requests not closed, rejected or cancelled." value={reqs.filter((r) => !["closed", "rejected", "cancelled"].includes(r.status)).length} icon={<AlertCircle size={18} />} tone="amber" />
        <StatCard label="My claims" info="Claims linked to your requests." value={claims.length} icon={<FileCheck2 size={18} />} tone="blue" />
        <StatCard label="Approved claims" info="Claims with decision approved." value={claims.filter((c) => c.decision === "approved").length} icon={<CheckCircle2 size={18} />} />
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        <div className="card p-5">
          <h3 className="font-semibold text-navy mb-3">Requests by status</h3>
          {chart.length === 0 ? <p className="text-sm text-slate-500">No requests yet.</p> : (
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="#DCE1E8" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="value" fill="#4169E1" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-navy">Recent claims</h3><Link to="/app/claims" className="link text-xs">View all →</Link></div>
          {claims.length === 0 ? <p className="text-sm text-slate-500">No claims yet.</p> : (
            <ul className="space-y-2 text-sm">{claims.slice(0, 6).map((c) => (
              <li key={c.id} className="flex items-center justify-between border-b border-slate-100 pb-2"><span><b>{c.ref_no}</b> <span className="text-slate-500 text-xs">· {c.serial_no}</span></span><StatusBadge status={c.decision} /></li>
            ))}</ul>
          )}
        </div>
      </div>
    </div>
  );
}

function TechnicianDashboard({ me }: { me: Me }) {
  const [reqs, setReqs] = useState<any[]>([]);
  const [repairs, setRepairs] = useState<any[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    Promise.all([api("/service-requests/"), api("/repairs/")])
      .then(([r, p]) => { setReqs(r.results || r); setRepairs(p.results || p); })
      .catch((e) => setErr(e.message));
  }, []);
  if (err) return <ErrorBox msg={err} />;
  const active = reqs.filter((r) => !["closed", "rejected", "cancelled", "resolved"].includes(r.status));
  return (
    <div>
      <PageTitle title="My jobs" sub={`${me.organization_name} · only work assigned to you`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Assigned" info="All requests assigned to you." value={reqs.length} icon={<ClipboardList size={18} />} />
        <StatCard label="In progress" info="Requests in assigned, in_progress, waiting_parts or waiting_customer status." value={active.length} icon={<Wrench size={18} />} tone="amber" />
        <StatCard label="Repairs completed" info="Your repairs with status completed." value={repairs.filter((r) => r.status === "completed").length} icon={<CheckCircle2 size={18} />} />
        <StatCard label="Total repairs" info="All repairs assigned to you." value={repairs.length} icon={<Package size={18} />} tone="blue" />
      </div>
      <div className="card p-5 mt-6">
        <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-navy">Today's work</h3><Link to="/app/requests" className="link text-xs">View all →</Link></div>
        {reqs.length === 0 ? <p className="text-sm text-slate-500">No jobs assigned yet.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr><th className="th">Ref</th><th className="th">Serial</th><th className="th">Customer</th><th className="th">Category</th><th className="th">Status</th></tr></thead>
            <tbody>{reqs.slice(0, 8).map((r) => (
              <tr key={r.id} className="border-t border-slate-100"><td className="td font-medium">{r.ref_no}</td><td className="td">{r.serial_no}</td><td className="td">{r.customer_name}</td><td className="td">{r.category}</td><td className="td"><StatusBadge status={r.status} /></td></tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
    </div>
  );
}

function CustomerDashboard({ me }: { me: Me }) {
  const [products, setProducts] = useState<any[]>([]);
  const [reqs, setReqs] = useState<any[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    Promise.all([api("/public/portal/products/"), api("/public/portal/requests/")])
      .then(([p, r]) => { setProducts(p); setReqs(r); })
      .catch((e) => setErr(e.message));
  }, []);
  if (err) return <ErrorBox msg={err} />;
  const active = products.filter((p) => p.warranty_status === "active");
  return (
    <div>
      <PageTitle title={`Hello${me.first_name ? ", " + me.first_name : ""}`} sub="Your products, warranty status and service requests" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="My products" info="Serial numbers registered to your account." value={products.length} icon={<Package size={18} />} />
        <StatCard label="Active warranties" info="Warranty registrations whose expiry date is in the future. Hint shows expired count." value={active.length} icon={<ShieldCheck size={18} />} />
        <StatCard label="My requests" info="Requests linked to your dealer record." value={reqs.length} icon={<ClipboardList size={18} />} tone="blue" />
        <StatCard label="Open requests" info="Requests not in closed, cancelled or rejected status." value={reqs.filter((r) => !["closed", "rejected", "cancelled", "resolved"].includes(r.status)).length} icon={<Wrench size={18} />} tone="amber" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-navy">My products</h3><Link to="/app/my-products" className="link text-xs">Manage →</Link></div>
          {products.length === 0 ? <p className="text-sm text-slate-500">No products registered yet. Add a serial number from My Products.</p> : (
            <ul className="space-y-2 text-sm">{products.slice(0, 5).map((p) => (
              <li key={p.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span><b>{p.model}</b> <span className="text-slate-500 text-xs">· {p.serial_no}</span></span>
                <span className="flex items-center gap-2 text-xs text-slate-500">{p.expires_on || ""} <StatusBadge status={p.warranty_status} /></span>
              </li>
            ))}</ul>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-navy">My requests</h3><Link to="/app/requests" className="link text-xs">View all →</Link></div>
          {reqs.length === 0 ? <p className="text-sm text-slate-500">No service requests yet.</p> : (
            <ul className="space-y-2 text-sm">{reqs.slice(0, 5).map((r) => (
              <li key={r.id} className="flex items-center justify-between border-b border-slate-100 pb-2"><span><b>{r.ref_no}</b> <span className="text-slate-500 text-xs">· {r.serial_no}</span></span><StatusBadge status={r.status} /></li>
            ))}</ul>
          )}
        </div>
      </div>
    </div>
  );
}

function SuperAdminDashboard({ me }: { me: Me }) {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/analytics/overview/").then(setData).catch((e) => setErr(e.message)); }, []);
  if (err) return <ErrorBox msg={err} />;
  if (!data) return <Loading />;
  return (
    <div>
      <PageTitle title="Platform overview" sub="Organizations, accounts and platform-wide activity" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total organizations" info="All organizations on the platform." value={data.total_organizations} icon={<Building2 size={18} />} />
        <StatCard label="Active organizations" info="Organizations with active subscription status." value={data.active_organizations} icon={<CheckCircle2 size={18} />} />
        <StatCard label="Total users" info="All user accounts on the platform." value={data.total_users} icon={<Users size={18} />} tone="blue" />
        <StatCard label="Suspended" info="Organizations with suspended subscription status." value={data.suspended_organizations} icon={<AlertCircle size={18} />} tone="red" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
        <StatCard label="Service requests" info="Total service requests. Hint shows open requests (not closed, cancelled or rejected)." value={data.total_requests} icon={<ClipboardList size={18} />} tone="amber" />
        <StatCard label="Warranty claims" info="Warranty claims across the platform." value={data.total_claims} icon={<FileCheck2 size={18} />} tone="amber" />
        <StatCard label="Registered products" info="Product models registered across the platform." value={data.total_products} icon={<Package size={18} />} />
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-navy">Organizations</h3><Link to="/app/organizations" className="link text-xs">Manage →</Link></div>
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr><th className="th">Name</th><th className="th">Industry</th><th className="th">Status</th></tr></thead>
            <tbody>{(data.organizations || []).map((o: any) => (
              <tr key={o.id} className="border-t border-slate-100"><td className="td font-medium">{o.name}</td><td className="td text-slate-500">{o.industry.replace(/_/g, " ")}</td><td className="td"><StatusBadge status={o.subscription_status} /></td></tr>
            ))}</tbody>
          </table></div>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-navy">Recent platform activity</h3><Link to="/app/audit" className="link text-xs">Audit logs →</Link></div>
          {(data.recent_activity || []).length === 0 ? <p className="text-sm text-slate-500">No activity yet.</p> : (
            <ul className="space-y-2 text-xs">{data.recent_activity.map((a: any) => (
              <li key={a.id} className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-teal shrink-0" /><div><div className="text-slate-700 font-medium">{a.action.replace(/[._]/g, " ")}</div><div className="text-slate-400">{a.actor__email || "system"} · {new Date(a.created_at).toLocaleString()}</div></div></li>
            ))}</ul>
          )}
        </div>
      </div>
    </div>
  );
}

function FinanceDashboard({ me }: { me: Me }) {
  const [summary, setSummary] = useState<any>(null);
  const [txns, setTxns] = useState<any[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    Promise.all([api("/payments/transactions/summary/"), api("/payments/transactions/")])
      .then(([s, t]) => { setSummary(s); setTxns(t.results || t); })
      .catch((e) => setErr(e.message));
  }, []);
  if (err) return <ErrorBox msg={err} />;
  if (!summary) return <Loading />;
  const money = (v: any) => `\u20b9${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  return (
    <div>
      <PageTitle title={`Welcome${me.first_name ? ", " + me.first_name : ""}`} sub={`${me.organization_name} \u00b7 verified payments only`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Verified payments" info="Count of successfully verified transactions." value={summary.total_verified_payments} icon={<CheckCircle2 size={18} />} />
        <StatCard label="Total received" info="Sum of all verified transaction amounts." value={money(summary.total_amount_received)} icon={<TrendingUp size={18} />} tone="blue" />
        <StatCard label="Today" info="Verified collections with payment date today." value={money(summary.today_collections)} icon={<ClipboardList size={18} />} tone="amber" />
        <StatCard label="This month" info="Verified collections from the 1st of this month." value={money(summary.month_collections)} icon={<ShieldCheck size={18} />} />
      </div>
      <div className="card p-5 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-navy">Recent verified payments</h3>
          <Link to="/app/payments" className="link text-xs">Open Payments &amp; Audit \u2192</Link>
        </div>
        {txns.length === 0 ? <p className="text-sm text-slate-500">No verified payments yet. Add a payment method in Payments &amp; Audit, then connect a provider or import a settlement report.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr><th className="th">Transaction</th><th className="th">UTR</th><th className="th">Amount</th><th className="th">Method</th><th className="th">Paid at</th></tr></thead>
            <tbody>{txns.slice(0, 6).map((t) => (
              <tr key={t.id} className="border-t border-slate-100"><td className="td font-medium">{t.transaction_id}</td><td className="td text-slate-500">{t.utr}</td><td className="td">{money(t.amount)}</td><td className="td capitalize">{t.method}</td><td className="td text-slate-500">{new Date(t.paid_at).toLocaleString()}</td></tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard({ me }: { me: Me }) {
  if (me.role === "super_admin") return <SuperAdminDashboard me={me} />;
  if (me.role === "finance_manager" || me.role === "auditor") return <FinanceDashboard me={me} />;
  if (me.role === "service_manager") return <ManagerDashboard me={me} />;
  if (me.role === "dealer") return <DealerDashboard me={me} />;
  if (me.role === "technician") return <TechnicianDashboard me={me} />;
  if (me.role === "customer") return <CustomerDashboard me={me} />;
  return <OrgDashboard me={me} />;
}
