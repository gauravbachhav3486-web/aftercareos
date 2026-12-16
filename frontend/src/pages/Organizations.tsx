import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, StatusBadge } from "../components/ui";

export default function Organizations() {
  const [rows, setRows] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try { const r = await api("/auth/platform-organizations/"); setRows(r.results || r); } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function setStatus(id: number, status: string) {
    try { await api(`/auth/platform-organizations/${id}/set_subscription_status/`, { method: "POST", body: JSON.stringify({ subscription_status: status }) }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Organizations" sub="Manage tenant organizations and their subscription status." />
      {err && <ErrorBox msg={err} />}
      <div className="card overflow-x-auto"><table className="w-full">
        <thead className="bg-canvas"><tr><th className="th">Name</th><th className="th">Industry</th><th className="th">Contact</th><th className="th">Status</th><th className="th">Actions</th></tr></thead>
        <tbody>{rows.map((o) => (
          <tr key={o.id} className="border-t border-slate-100">
            <td className="td font-medium">{o.name}</td><td className="td capitalize">{o.industry.replace(/_/g, " ")}</td>
            <td className="td text-slate-500">{o.contact_email || "—"}</td><td className="td"><StatusBadge status={o.subscription_status} /></td>
            <td className="td"><div className="flex flex-wrap gap-1.5">
              {["active", "trialing", "suspended", "cancelled"].filter((s) => s !== o.subscription_status).map((s) => (
                <button key={s} className="btn-ghost text-xs px-2 py-1" onClick={() => setStatus(o.id, s)}>{s}</button>
              ))}
            </div></td>
          </tr>
        ))}</tbody>
      </table></div>
    </div>
  );
}
