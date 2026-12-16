import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Empty } from "../components/ui";

export default function AuditLogs() {
  const [rows, setRows] = useState<any[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/audit-logs/").then((r) => setRows(r.results || r)).catch((e) => setErr(e.message)).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Audit logs" sub="Sensitive actions recorded across the platform." />
      {err && <ErrorBox msg={err} />}
      {rows.length === 0 ? <Empty text="No audit entries yet." /> : (
        <div className="card overflow-x-auto"><table className="w-full">
          <thead className="bg-canvas"><tr><th className="th">Action</th><th className="th">Entity</th><th className="th">Actor</th><th className="th">When</th></tr></thead>
          <tbody>{rows.map((l) => (
            <tr key={l.id} className="border-t border-slate-100"><td className="td font-medium">{l.action.replace(/[._]/g, " ")}</td><td className="td">{l.entity_type} #{l.entity_id}</td><td className="td text-slate-500">{l.actor_email || "system"}</td><td className="td text-slate-500">{new Date(l.created_at).toLocaleString()}</td></tr>
          ))}</tbody>
        </table></div>
      )}
    </div>
  );
}
