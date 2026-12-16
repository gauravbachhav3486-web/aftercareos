import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, StatusBadge } from "../components/ui";

export default function PlatformUsers() {
  const [rows, setRows] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try { const r = await api("/auth/platform-users/"); setRows(r.results || r); } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function toggle(id: number) {
    try { await api(`/auth/platform-users/${id}/toggle_active/`, { method: "POST" }); load(); } catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="User accounts" sub="Activate or deactivate accounts across organizations." />
      {err && <ErrorBox msg={err} />}
      <div className="card overflow-x-auto"><table className="w-full">
        <thead className="bg-canvas"><tr><th className="th">Email</th><th className="th">Organization</th><th className="th">Role</th><th className="th">Status</th><th className="th"></th></tr></thead>
        <tbody>{rows.map((u) => (
          <tr key={u.id} className="border-t border-slate-100">
            <td className="td font-medium">{u.email}</td><td className="td">{u.organization_name || "—"}</td>
            <td className="td capitalize">{u.role.replace(/_/g, " ")}</td><td className="td"><StatusBadge status={u.is_active ? "active" : "suspended"} /></td>
            <td className="td"><button className="link text-xs" onClick={() => toggle(u.id)}>{u.is_active ? "Deactivate" : "Activate"}</button></td>
          </tr>
        ))}</tbody>
      </table></div>
    </div>
  );
}
