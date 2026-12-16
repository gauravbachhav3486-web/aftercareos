import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, ClipboardList, Search, CheckCircle2 } from "lucide-react";
import { api } from "../api";
import { StatusBadge } from "../components/ui";
import Logo from "../components/Logo";

export default function Portal() {
  const [serial, setSerial] = useState("");
  const [result, setResult] = useState<any>(null);
  const [err, setErr] = useState("");
  const [ref, setRef] = useState(""); const [track, setTrack] = useState<any>(null);
  const [form, setForm] = useState({ serial_no: "", name: "", phone: "", category: "Leakage", description: "" });
  const [submitted, setSubmitted] = useState<any>(null);

  async function lookup(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setResult(null);
    try { setResult(await api(`/public/lookup/${encodeURIComponent(serial.trim())}/`)); } catch (e: any) { setErr(e.message); }
  }
  async function submitRequest(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { setSubmitted(await api("/public/service-requests/", { method: "POST", body: JSON.stringify(form) })); } catch (e: any) { setErr(e.message); }
  }
  async function trackRequest(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setTrack(null);
    try { setTrack(await api(`/public/service-requests/${encodeURIComponent(ref.trim())}/`)); } catch (e: any) { setErr(e.message); }
  }
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/portal" className="flex items-center gap-2.5">
            <Logo size={30} />
            <span className="text-sm text-slate-500 border-l border-slate-200 pl-2.5">Customer portal</span>
          </Link>
          <Link to="/login" className="text-sm font-medium text-teal hover:underline">Staff sign in</Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-5 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy tracking-tight">Warranty & service portal</h1>
          <p className="text-sm text-slate-500 mt-1">Check your warranty, raise a service request and track its progress — no account needed.</p>
        </div>
        {err && <div className="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">{err}</div>}

        <section className="rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="h-8 w-8 rounded-lg bg-teal/10 text-teal grid place-items-center"><ShieldCheck size={17} /></span>
            <h2 className="font-semibold text-navy">Check warranty by serial number</h2>
          </div>
          <form onSubmit={lookup} className="flex flex-col sm:flex-row gap-2">
            <input className="input flex-1" value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="Enter serial number (e.g. AP-2026-0001)" required />
            <button className="btn-primary whitespace-nowrap"><Search size={15} /> Check warranty</button>
          </form>
          {result && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-canvas p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-navy">{result.model} · {result.serial_no}</div>
                  <div className="text-slate-500 text-xs">{result.organization}</div>
                </div>
                <StatusBadge status={result.warranty.status} />
              </div>
              {result.warranty.expires_on && <div className="text-slate-600 mt-2">Warranty expires on <b>{result.warranty.expires_on}</b></div>}
              {result.warranty.components?.length > 0 && (
                <div className="mt-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">Component coverage</div>
                  <ul className="space-y-1.5">{result.warranty.components.map((c: any) => (
                    <li key={c.component} className="flex items-center justify-between gap-2 rounded-md bg-white border border-slate-200 px-3 py-1.5">
                      <span>{c.component}</span><span className="flex items-center gap-2 text-xs text-slate-500">{c.expires_on} <StatusBadge status={c.status} /></span>
                    </li>
                  ))}</ul>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="h-8 w-8 rounded-lg bg-teal/10 text-teal grid place-items-center"><ClipboardList size={17} /></span>
            <h2 className="font-semibold text-navy">Submit a service request</h2>
          </div>
          {submitted ? (
            <div className="rounded-lg border border-teal/30 bg-teal/5 p-4 text-sm flex items-start gap-2">
              <CheckCircle2 size={18} className="text-teal shrink-0 mt-0.5" />
              <div>Request created. Your reference number is <b>{submitted.ref_no}</b> — current status <StatusBadge status={submitted.status} />. Save this reference to track your request.</div>
            </div>
          ) : (
            <form onSubmit={submitRequest} className="grid sm:grid-cols-2 gap-3">
              <div><label className="label">Serial number</label><input className="input" required value={form.serial_no} onChange={(e) => setForm({ ...form, serial_no: e.target.value })} placeholder="AP-2026-0001" /></div>
              <div><label className="label">Your name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><label className="label">Phone</label><input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div><label className="label">Issue category</label>
                <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {["Leakage", "Motor noise", "No power", "Filter issue", "Installation", "Other"].map((c) => <option key={c}>{c}</option>)}
                </select></div>
              <div className="sm:col-span-2"><label className="label">Problem description</label><textarea className="input" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe what is happening with the product" /></div>
              <button className="btn-primary sm:col-span-2">Submit request</button>
            </form>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="h-8 w-8 rounded-lg bg-teal/10 text-teal grid place-items-center"><Search size={17} /></span>
            <h2 className="font-semibold text-navy">Track a request</h2>
          </div>
          <form onSubmit={trackRequest} className="flex flex-col sm:flex-row gap-2">
            <input className="input flex-1" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Request reference (e.g. SR-2026-000001)" required />
            <button className="btn-ghost whitespace-nowrap">Track request</button>
          </form>
          {track && (
            <div className="mt-4 text-sm">
              <div className="flex flex-wrap items-center gap-2 font-semibold text-navy">{track.ref_no} · {track.serial_no} <StatusBadge status={track.status} /></div>
              <ol className="mt-3 border-l-2 border-teal/30 pl-4 space-y-2.5">
                {track.events.map((ev: any, i: number) => (
                  <li key={i}><span className="font-medium capitalize">{ev.to_status.replace(/_/g, " ")}</span> <span className="text-slate-500 text-xs">— {new Date(ev.created_at).toLocaleString()}</span>{ev.note && <div className="text-slate-500 text-xs">{ev.note}</div>}</li>
                ))}
              </ol>
            </div>
          )}
        </section>

        <div className="text-sm text-slate-500 border-t border-slate-200 pt-4">
          Already have an account? <Link to="/login" className="link">Sign in to the customer dashboard</Link> to see all your products and requests in one place.
        </div>
        <footer className="pt-2 text-xs text-slate-400">
          AftercareOS — Engineered by Gaurav Bachhav
        </footer>
      </main>
    </div>
  );
}
