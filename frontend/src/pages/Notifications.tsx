import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Empty } from "../components/ui";

export default function Notifications() {
  const [rows, setRows] = useState<any[]>([]); const [prefs, setPrefs] = useState<any>(null);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try {
      const [n, p] = await Promise.all([api("/notifications/"), api("/notifications/preferences/")]);
      setRows(n.results || n); setPrefs(p);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function markRead(id: number) { try { await api(`/notifications/${id}/read/`, { method: "POST" }); load(); } catch (e: any) { setErr(e.message); } }
  async function markAll() { try { await api("/notifications/read_all/", { method: "POST" }); load(); } catch (e: any) { setErr(e.message); } }
  async function togglePref(key: string) {
    if (!prefs) return;
    try { const p = await api("/notifications/preferences/", { method: "PATCH", body: JSON.stringify({ [key]: !prefs[key] }) }); setPrefs(p); }
    catch (e: any) { setErr(e.message); }
  }
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Notifications" sub="In-app notifications and your delivery preferences."
        actions={<button className="btn-ghost" onClick={markAll}><CheckCheck size={15} /> Mark all read</button>} />
      {err && <ErrorBox msg={err} />}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          {rows.length === 0 ? <Empty text="No notifications yet." /> : (
            <div className="card divide-y divide-slate-100">
              {rows.map((n) => (
                <div key={n.id} className={`p-4 flex gap-3 ${n.read_at ? "" : "bg-teal/[0.03]"}`}>
                  <span className={`h-8 w-8 shrink-0 rounded-lg grid place-items-center ${n.read_at ? "bg-slate-100 text-slate-400" : "bg-teal/10 text-teal"}`}><Bell size={15} /></span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-navy">{n.message}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{n.type.replace(/_/g, " ")} · {new Date(n.created_at).toLocaleString()}</div>
                  </div>
                  {!n.read_at && <button className="link text-xs shrink-0" onClick={() => markRead(n.id)}>Mark read</button>}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card p-5 h-fit">
          <h3 className="font-semibold text-navy mb-3">Preferences</h3>
          {prefs && (
            <div className="space-y-3 text-sm">
              {[["in_app", "In-app notifications"], ["email", "Email notifications"], ["service_updates", "Service request updates"], ["claim_updates", "Claim updates"], ["warranty_expiry", "Warranty expiry reminders"]].map(([k, l]) => (
                <label key={k} className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-slate-600">{l}</span>
                  <input type="checkbox" className="h-4 w-4 accent-teal" checked={!!prefs[k]} onChange={() => togglePref(k)} />
                </label>
              ))}
              <p className="text-xs text-slate-400 pt-2 border-t border-slate-100">Email delivery uses the configured backend (console in local development). WhatsApp is a future integration.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
