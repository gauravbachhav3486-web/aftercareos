import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox } from "../components/ui";

export default function Settings() {
  const [org, setOrg] = useState<any>(null); const [users, setUsers] = useState<any[]>([]); const [logs, setLogs] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api("/organizations/current/"), api("/users/"), api("/audit-logs/")])
      .then(([o, u, l]) => { setOrg(o); setUsers(u.results || u); setLogs(l.results || l); })
      .catch((e) => setErr(e.message)).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Settings" sub="Organization profile, team and audit log." />
      {err && <ErrorBox msg={err} />}
      {org && <div className="card p-4 mb-4 text-sm"><b>{org.name}</b> · {org.industry} · {org.contact_email}</div>}
      <div className="card p-4 mb-4"><h3 className="font-semibold mb-2">Team</h3>
        <table className="w-full text-sm"><thead className="text-left text-slate-500"><tr><th className="p-2">Email</th><th className="p-2">Role</th></tr></thead>
          <tbody>{users.map((u) => <tr key={u.id} className="border-t border-slate-100"><td className="p-2">{u.email}</td><td className="p-2">{u.role.replace(/_/g, " ")}</td></tr>)}</tbody></table></div>
      <div className="card p-4"><h3 className="font-semibold mb-2">Audit log</h3>
        {logs.length === 0 ? <p className="text-sm text-slate-500">No entries yet.</p> : <ul className="text-sm space-y-1">{logs.slice(0, 20).map((l) => <li key={l.id}><b>{l.action}</b> · {l.entity_type} #{l.entity_id} <span className="text-slate-500">— {new Date(l.created_at).toLocaleString()}</span></li>)}</ul>}</div>
    </div>
  );
}
