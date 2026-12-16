import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerOrg } from "../api";

export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ org_name: "", industry: "water_purifier", email: "", password: "", first_name: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { await registerOrg(f); nav("/app"); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={submit} className="card p-6 w-full max-w-md space-y-4">
        <h2 className="text-xl font-bold text-navy">Create your organization</h2>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <div><label className="label">Organization name</label><input className="input" required value={f.org_name} onChange={(e) => setF({ ...f, org_name: e.target.value })} /></div>
        <div><label className="label">Industry</label>
          <select className="input" value={f.industry} onChange={(e) => setF({ ...f, industry: e.target.value })}>
            <option value="water_purifier">Water purifier</option><option value="solar">Solar equipment</option>
            <option value="industrial_pump">Industrial pump</option><option value="electronics">Electronics & appliances</option>
            <option value="distributor">Equipment distributor</option>
          </select></div>
        <div><label className="label">Your name</label><input className="input" value={f.first_name} onChange={(e) => setF({ ...f, first_name: e.target.value })} /></div>
        <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label">Password (min 8 chars)</label><input className="input" type="password" required minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Creating…" : "Create organization"}</button>
        <p className="text-xs text-slate-500">Already have an account? <Link className="text-teal" to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
