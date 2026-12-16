import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("owner@aquapure.example");
  const [password, setPassword] = useState("Demo@12345");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { await login(email, password); nav("/app"); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between bg-navy text-white p-10">
        <div className="text-2xl font-bold">Aftercare<span className="text-teal">OS</span></div>
        <div>
          <h1 className="text-4xl font-bold leading-tight">After-sales, finally<br />in one system.</h1>
          <p className="mt-4 text-slate-300 max-w-sm">Warranty, service requests, claims, dealers, technicians and analytics — for every serial number you sell.</p>
        </div>
        <div className="text-xs text-slate-400">Demo data is synthetic. No real customer information.</div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card p-6 w-full max-w-sm space-y-4">
          <h2 className="text-xl font-bold text-navy">Sign in</h2>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <div><label className="label">Email</label><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label className="label">Password</label><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          <p className="text-xs text-slate-500">New here? <Link className="text-teal" to="/register">Create an organization</Link> · <Link className="text-teal" to="/portal">Customer portal</Link></p>
        </form>
      </div>
    </div>
  );
}
