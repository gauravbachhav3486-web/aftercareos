import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, StatusBadge, Modal } from "../components/ui";

export default function Settings() {
  const [org, setOrg] = useState<any>(null); const [users, setUsers] = useState<any[]>([]); const [logs, setLogs] = useState<any[]>([]);
  const [invites, setInvites] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [orgForm, setOrgForm] = useState<any>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [inv, setInv] = useState({ email: "", role: "service_manager" });
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [o, u, l, i] = await Promise.all([api("/auth/organizations/current/"), api("/auth/users/"), api("/audit-logs/"), api("/auth/invitations/")]);
      setOrg(o); setOrgForm({ name: o.name, industry: o.industry, gstin: o.gstin, contact_email: o.contact_email, phone: o.phone, address: o.address });
      setUsers(u.results || u); setLogs(l.results || l); setInvites(i.results || i);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function saveOrg(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    try { await api("/auth/organizations/current/", { method: "PATCH", body: JSON.stringify(orgForm) }); setMsg("Organization updated."); load(); }
    catch (e: any) { setErr(e.message); }
  }
  async function toggleUser(id: number) {
    try { await api(`/auth/users/${id}/toggle_active/`, { method: "POST" }); load(); } catch (e: any) { setErr(e.message); }
  }
  async function invite(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await api("/auth/invitations/", { method: "POST", body: JSON.stringify(inv) }); setShowInvite(false); setInv({ email: "", role: "service_manager" }); load(); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Settings" sub="Organization profile, team, invitations and audit log." />
      {err && <ErrorBox msg={err} />}
      {msg && <div className="rounded-lg bg-teal/10 border border-teal/30 text-teal text-sm p-3 mb-4">{msg}</div>}
      {orgForm && (
        <form onSubmit={saveOrg} className="card p-5 mb-4 grid md:grid-cols-2 gap-3">
          <h3 className="font-semibold text-navy md:col-span-2">Organization profile</h3>
          <div><label className="label">Name</label><input className="input" value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} /></div>
          <div><label className="label">Industry</label>
            <select className="input" value={orgForm.industry} onChange={(e) => setOrgForm({ ...orgForm, industry: e.target.value })}>
              {["water_purifier", "solar", "industrial_pump", "agri_machinery", "commercial_equipment", "electronics", "distributor"].map((i) => <option key={i} value={i}>{i.replace(/_/g, " ")}</option>)}
            </select></div>
          <div><label className="label">Contact email</label><input className="input" value={orgForm.contact_email} onChange={(e) => setOrgForm({ ...orgForm, contact_email: e.target.value })} /></div>
          <div><label className="label">Phone</label><input className="input" value={orgForm.phone} onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })} /></div>
          <div><label className="label">GSTIN</label><input className="input" value={orgForm.gstin} onChange={(e) => setOrgForm({ ...orgForm, gstin: e.target.value })} /></div>
          <div><label className="label">Address</label><input className="input" value={orgForm.address} onChange={(e) => setOrgForm({ ...orgForm, address: e.target.value })} /></div>
          <div className="md:col-span-2"><button className="btn-primary">Save changes</button></div>
        </form>
      )}
      <div className="card p-5 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-navy">Team</h3>
          <button className="btn-ghost text-xs" onClick={() => setShowInvite(true)}>Invite user</button>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr><th className="th">Email</th><th className="th">Name</th><th className="th">Role</th><th className="th">Status</th><th className="th"></th></tr></thead>
          <tbody>{users.map((u) => (
            <tr key={u.id} className="border-t border-slate-100"><td className="td">{u.email}</td><td className="td">{u.first_name || "—"}</td><td className="td capitalize">{u.role.replace(/_/g, " ")}</td>
              <td className="td"><StatusBadge status={u.is_active ? "active" : "suspended"} /></td>
              <td className="td"><button className="link text-xs" onClick={() => toggleUser(u.id)}>{u.is_active ? "Deactivate" : "Activate"}</button></td></tr>
          ))}</tbody>
        </table></div>
        {invites.length > 0 && (
          <div className="mt-4">
            <div className="label">Pending invitations</div>
            <ul className="text-sm space-y-1">{invites.map((i) => (
              <li key={i.id} className="flex justify-between border-b border-slate-100 py-1.5"><span>{i.email} · {i.role.replace(/_/g, " ")}</span><span className="text-xs text-slate-500">{i.accepted_at ? "Accepted" : `Token: ${i.token.slice(0, 10)}…`}</span></li>
            ))}</ul>
          </div>
        )}
      </div>
      <div className="card p-5">
        <h3 className="font-semibold text-navy mb-3">Audit log</h3>
        {logs.length === 0 ? <p className="text-sm text-slate-500">No entries yet.</p> : (
          <ul className="text-sm space-y-1.5">{logs.slice(0, 30).map((l) => (
            <li key={l.id}><b>{l.action.replace(/[._]/g, " ")}</b> · {l.entity_type} #{l.entity_id} <span className="text-slate-500 text-xs">— {new Date(l.created_at).toLocaleString()}</span></li>
          ))}</ul>
        )}
      </div>
      {showInvite && (
        <Modal title="Invite user" onClose={() => setShowInvite(false)}>
          <form onSubmit={invite} className="space-y-3">
            <div><label className="label">Email</label><input className="input" type="email" required value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} /></div>
            <div><label className="label">Role</label>
              <select className="input" value={inv.role} onChange={(e) => setInv({ ...inv, role: e.target.value })}>
                {["org_admin", "service_manager", "finance_manager", "auditor", "dealer", "technician", "customer"].map((r) => <option key={r} value={r}>{r.replace(/_/g, " ")}</option>)}
              </select></div>
            <button className="btn-primary w-full">Create invitation</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
