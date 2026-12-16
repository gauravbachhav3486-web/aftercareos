import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { StatusBadge } from "../components/ui";

export default function Portal() {
  const [serial, setSerial] = useState("AP-2026-0001");
  const [result, setResult] = useState<any>(null);
  const [err, setErr] = useState("");
  const [ref, setRef] = useState(""); const [track, setTrack] = useState<any>(null);
  const [form, setForm] = useState({ serial_no: "AP-2026-0001", name: "", phone: "", category: "Leakage", description: "" });
  const [submitted, setSubmitted] = useState<any>(null);

  async function lookup(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setResult(null);
    try { setResult(await api(`/public/lookup/${encodeURIComponent(serial)}/`)); } catch (e: any) { setErr(e.message); }
  }
  async function submitRequest(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { setSubmitted(await api("/public/service-requests/", { method: "POST", body: JSON.stringify(form) })); } catch (e: any) { setErr(e.message); }
  }
  async function trackRequest(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setTrack(null);
    try { setTrack(await api(`/public/service-requests/${encodeURIComponent(ref)}/`)); } catch (e: any) { setErr(e.message); }
  }
  return (
    <div className="min-h-screen">
      <header className="bg-navy text-white px-6 py-4 flex items-center justify-between">
        <Link to="/portal" className="font-bold text-lg">Aftercare<span className="text-teal">OS</span> <span className="text-xs font-normal text-slate-300">Customer portal</span></Link>
        <Link to="/login" className="text-sm text-teal">Staff sign in</Link>
      </header>
      <main className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="card p-6">
          <h2 className="font-bold text-navy mb-3">Check warranty by serial number</h2>
          <form onSubmit={lookup} className="flex gap-2">
            <input className="input" value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="e.g. AP-2026-0001" />
            <button className="btn-primary whitespace-nowrap">Check</button>
          </form>
          {err && <p className="text-sm text-red-600 mt-2">{err}</p>}
          {result && (
            <div className="mt-4 rounded-lg bg-canvas p-4 text-sm">
              <div className="font-semibold">{result.model} · {result.serial_no}</div>
              <div className="text-slate-500">{result.organization}</div>
              <div className="mt-2 flex items-center gap-2">Warranty: <StatusBadge status={result.warranty.status} /></div>
              {result.warranty.expires_on && <div className="text-slate-600 mt-1">Expires on {result.warranty.expires_on}</div>}
              {result.warranty.components?.length > 0 && (
                <ul className="mt-2 space-y-1">{result.warranty.components.map((c: any) => (
                  <li key={c.component} className="flex gap-2 items-center">{c.component} — {c.expires_on} <StatusBadge status={c.status} /></li>
                ))}</ul>
              )}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-bold text-navy mb-3">Submit a service request</h2>
          {submitted ? (
            <div className="text-sm">Request created. Your reference: <b>{submitted.ref_no}</b> — status <StatusBadge status={submitted.status} /></div>
          ) : (
            <form onSubmit={submitRequest} className="grid md:grid-cols-2 gap-3">
              <div><label className="label">Serial number</label><input className="input" required value={form.serial_no} onChange={(e) => setForm({ ...form, serial_no: e.target.value })} /></div>
              <div><label className="label">Your name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><label className="label">Phone</label><input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div><label className="label">Category</label><input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
              <div className="md:col-span-2"><label className="label">Problem description</label><textarea className="input" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <button className="btn-primary md:col-span-2">Submit request</button>
            </form>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-bold text-navy mb-3">Track a request</h2>
          <form onSubmit={trackRequest} className="flex gap-2">
            <input className="input" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="SR-2026-000001" />
            <button className="btn-ghost whitespace-nowrap">Track</button>
          </form>
          {track && (
            <div className="mt-4 text-sm">
              <div className="font-semibold">{track.ref_no} · {track.serial_no} <StatusBadge status={track.status} /></div>
              <ol className="mt-3 border-l-2 border-teal/30 pl-4 space-y-2">
                {track.events.map((ev: any, i: number) => (
                  <li key={i}><span className="font-medium">{ev.to_status.replace(/_/g, " ")}</span> <span className="text-slate-500">— {new Date(ev.created_at).toLocaleString()}</span>{ev.note && <div className="text-slate-500">{ev.note}</div>}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
        <footer className="pt-4 border-t border-slate-200 text-xs text-slate-400">
          AftercareOS — Engineered by Gaurav Bachhav
        </footer>
      </main>
    </div>
  );
}
