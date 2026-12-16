import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import Logo from "../components/Logo";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { await login(email, password); nav("/app"); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-navy text-white p-10">
        <Link to="/"><Logo dark /></Link>
        <div>
          <h1 className="text-4xl font-bold leading-tight">After-sales, finally<br />in one system.</h1>
          <p className="mt-4 text-slate-300 max-w-sm">Warranty, service requests, claims, dealers, technicians and analytics — for every serial number you sell.</p>
        </div>
        <div className="text-xs text-slate-400">Open source (MIT) · Self-hosted · Demo data is synthetic.</div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card p-6 w-full max-w-sm space-y-4">
          <div className="lg:hidden"><Logo /></div>
          <h2 className="text-xl font-bold text-navy">Sign in</h2>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <div><label className="label">Email</label><input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div><label className="label">Password</label><input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          <p className="text-xs text-slate-500">New here? <Link className="link" to="/register">Create an organization</Link> · <Link className="link" to="/portal">Customer portal</Link></p>
          <p className="text-[11px] text-slate-400 border-t border-slate-100 pt-3">Demo accounts (after running <code>seed_demo</code>): owner@aquapure.example, admin@aquapure.example, manager@aquapure.example, dealer@aquapure.example, tech@aquapure.example, customer@example.com — password Demo@12345. Super admin: super@aftercareos.example.</p>
        </form>
      </div>
    </div>
  );
}
