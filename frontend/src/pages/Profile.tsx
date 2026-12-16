import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox } from "../components/ui";

export default function Profile() {
  const [me, setMe] = useState<any>(null); const [err, setErr] = useState(""); const [msg, setMsg] = useState("");
  const [f, setF] = useState({ first_name: "", last_name: "", phone: "" });
  const [pw, setPw] = useState({ old_password: "", new_password: "" });
  useEffect(() => {
    api("/auth/me/").then((m) => { setMe(m); setF({ first_name: m.first_name || "", last_name: m.last_name || "", phone: m.phone || "" }); }).catch((e) => setErr(e.message));
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    try { const m = await api("/auth/profile/", { method: "PATCH", body: JSON.stringify(f) }); setMe(m); setMsg("Profile updated."); }
    catch (e: any) { setErr(e.message); }
  }
  async function changePw(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    try { await api("/auth/change-password/", { method: "POST", body: JSON.stringify(pw) }); setPw({ old_password: "", new_password: "" }); setMsg("Password changed."); }
    catch (e: any) { setErr(e.message); }
  }
  if (!me) return <Loading />;
  return (
    <div>
      <PageTitle title="Profile" sub="Update your personal details and password." />
      {err && <ErrorBox msg={err} />}
      {msg && <div className="rounded-lg bg-teal/10 border border-teal/30 text-teal text-sm p-3 mb-4">{msg}</div>}
      <div className="grid md:grid-cols-2 gap-4">
        <form onSubmit={save} className="card p-5 space-y-3">
          <h3 className="font-semibold text-navy">Personal details</h3>
          <div><label className="label">Email</label><input className="input bg-slate-50" value={me.email} disabled /></div>
          <div><label className="label">First name</label><input className="input" value={f.first_name} onChange={(e) => setF({ ...f, first_name: e.target.value })} /></div>
          <div><label className="label">Last name</label><input className="input" value={f.last_name} onChange={(e) => setF({ ...f, last_name: e.target.value })} /></div>
          <div><label className="label">Phone</label><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          <button className="btn-primary">Save profile</button>
        </form>
        <form onSubmit={changePw} className="card p-5 space-y-3 h-fit">
          <h3 className="font-semibold text-navy">Change password</h3>
          <div><label className="label">Current password</label><input className="input" type="password" required value={pw.old_password} onChange={(e) => setPw({ ...pw, old_password: e.target.value })} /></div>
          <div><label className="label">New password</label><input className="input" type="password" required minLength={8} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} /></div>
          <button className="btn-ghost">Change password</button>
        </form>
      </div>
    </div>
  );
}
