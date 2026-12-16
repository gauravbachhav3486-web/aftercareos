import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, StatusBadge } from "../components/ui";
import type { Me } from "../types";

export default function Dashboard({ me }: { me: Me }) {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (me.role === "customer" || me.role === "dealer" || me.role === "technician") {
      api("/service-requests/").then((r) => setData({ requests: r.results || r })).catch((e) => setErr(e.message));
    } else {
      api("/analytics/overview/").then(setData).catch((e) => setErr(e.message));
    }
  }, [me.role]);
  if (err) return <ErrorBox msg={err} />;
  if (!data) return <Loading />;

  if (me.role === "customer" || me.role === "dealer" || me.role === "technician") {
    const reqs = data.requests || [];
    return (
      <div>
        <PageTitle title={me.role === "technician" ? "My jobs" : me.role === "dealer" ? "Dealer dashboard" : "My dashboard"} sub={`Signed in as ${me.role.replace(/_/g, " ")}`} />
        {reqs.length === 0 ? <div className="card p-8 text-center text-slate-500">No service requests yet.</div> : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-canvas text-left text-slate-500"><tr><th className="p-3">Ref</th><th className="p-3">Serial</th><th className="p-3">Category</th><th className="p-3">Status</th></tr></thead>
              <tbody>{reqs.map((r: any) => (
                <tr key={r.id} className="border-t border-slate-100"><td className="p-3 font-medium">{r.ref_no}</td><td className="p-3">{r.serial_no}</td><td className="p-3">{r.category}</td><td className="p-3"><StatusBadge status={r.status} /></td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  const cards = [
    ["Registered products", data.total_products], ["Active warranties", data.active_warranties], ["Expired warranties", data.expired_warranties],
    ["Open requests", data.open_requests], ["Pending claims", data.pending_claims], ["Completed repairs", data.completed_repairs],
  ];
  return (
    <div>
      <PageTitle title="Dashboard" sub={`${me.organization_name} · live numbers from the database`} />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map(([label, val]) => (
          <div key={label as string} className="card p-4">
            <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
            <div className="text-2xl font-bold text-navy mt-1">{val as number}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 card p-4 flex flex-wrap gap-3 text-sm">
        <Link className="btn-primary" to="/app/requests">View service requests</Link>
        <Link className="btn-ghost" to="/app/claims">View claims</Link>
        <Link className="btn-ghost" to="/app/analytics">Open analytics</Link>
      </div>
    </div>
  );
}
