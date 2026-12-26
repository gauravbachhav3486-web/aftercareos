import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpen, Search, X, ChevronRight, ChevronLeft, CheckCircle2, Info, Plus, Pencil, Trash2, RotateCcw, LifeBuoy,
} from "lucide-react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox, Modal } from "../components/ui";
import type { Me } from "../types";
import { ARTICLES, CATEGORIES, ROLE_LABELS, searchArticles, visibleArticles, type CategoryId, type DocArticle, type Role } from "../help/content";

const ADMIN_ROLES: Role[] = ["super_admin", "org_owner", "org_admin"];

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**") ? <strong key={i} className="text-navy">{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>
  );
}

function DocBody({ body }: { body: string }) {
  const lines = body.split("\n");
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) {
      out.push(<ul key={`ul-${out.length}`} className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 my-2">{list.map((li, i) => <li key={i}>{renderInline(li)}</li>)}</ul>);
      list = [];
    }
  };
  lines.forEach((line, i) => {
    const t = line.trim();
    if (t.startsWith("## ")) { flush(); out.push(<h3 key={i} className="text-base font-bold text-navy mt-5 mb-2 first:mt-0">{t.slice(3)}</h3>); }
    else if (t.startsWith("- ")) { list.push(t.slice(2)); }
    else if (/^\d+\.\s/.test(t)) { flush(); out.push(<p key={i} className="text-sm text-slate-700 my-1 pl-1">{renderInline(t)}</p>); }
    else if (t === "") { flush(); }
    else { flush(); out.push(<p key={i} className="text-sm text-slate-700 leading-relaxed my-2">{renderInline(t)}</p>); }
  });
  flush();
  return <div>{out}</div>;
}

function mergeArticles(custom: any[]): DocArticle[] {
  const builtinSlugs = new Set(ARTICLES.map((a) => a.slug));
  const extra: DocArticle[] = custom
    .filter((c) => !builtinSlugs.has(c.slug))
    .map((c) => ({
      slug: c.slug, title: c.title, category: c.category as CategoryId, summary: c.summary || "",
      roles: (c.roles || []) as Role[], body: c.body || "", order: c.order ?? 100,
    }));
  return [...ARTICLES, ...extra];
}

export default function Help({ me }: { me: Me }) {
  const [custom, setCustom] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [query, setQuery] = useState("");
  const [params] = useSearchParams();
  const [activeSlug, setActiveSlug] = useState<string | null>(params.get("article"));
  const [showManage, setShowManage] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({ slug: "", title: "", category: "features", summary: "", body: "", roles: [], published: true, order: 100 });
  const [msg, setMsg] = useState("");
  const isAdmin = ADMIN_ROLES.includes(me.role);

  async function load() {
    setLoading(true);
    try {
      const r = await api("/help/articles/");
      setCustom(r.results || r);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const all = useMemo(() => mergeArticles(custom), [custom]);
  const roleArticles = useMemo(() => all.filter((a) => a.roles.length === 0 || a.roles.includes(me.role)), [all, me.role]);
  const results = useMemo(() => (query.trim() ? searchArticles(roleArticles, query) : []), [roleArticles, query]);
  const filtered = useMemo(() => {
    const base = query.trim() ? results : roleArticles;
    return cat === "all" ? base : base.filter((a) => a.category === cat);
  }, [roleArticles, results, cat, query]);
  const active = activeSlug ? roleArticles.find((a) => a.slug === activeSlug) : null;

  async function saveArticle(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    try {
      if (editing?.id) await api(`/help/articles/${editing.slug}/`, { method: "PATCH", body: JSON.stringify(form) });
      else await api("/help/articles/", { method: "POST", body: JSON.stringify(form) });
      setEditing(null); setShowManage(true); setMsg("Article saved."); load();
    } catch (e: any) { setErr(e.message); }
  }
  async function deleteArticle(slug: string) {
    if (!window.confirm(`Delete article "${slug}"?`)) return;
    try { await api(`/help/articles/${slug}/`, { method: "DELETE" }); load(); } catch (e: any) { setErr(e.message); }
  }
  async function restartTour() {
    try { await api("/help/progress/reset/", { method: "POST" }); window.dispatchEvent(new Event("aco:restart-tour")); setMsg("Onboarding tour will restart on your next dashboard visit."); }
    catch (e: any) { setErr(e.message); }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <PageTitle
        title="Help & Documentation"
        sub={`Interactive user manual for ${ROLE_LABELS[me.role] || me.role} · ${roleArticles.length} articles available to you`}
        actions={
          <>
            <button className="btn-ghost text-xs" onClick={restartTour}><RotateCcw size={14} /> Restart onboarding tour</button>
            {isAdmin && <button className="btn-primary text-xs" onClick={() => { setShowManage(true); setEditing(null); }}><Pencil size={14} /> Manage articles</button>}
          </>
        }
      />
      {err && <ErrorBox msg={err} />}
      {msg && <div className="rounded-lg bg-teal/10 border border-teal/30 text-teal text-sm p-3 mb-4">{msg}</div>}

      <div className="card p-4 mb-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9 pr-9"
            placeholder="Search documentation: warranty, claim, assign, repair, 403, serial…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveSlug(null); }}
          />
          {query && <button className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy" onClick={() => setQuery("")} aria-label="Clear search"><X size={15} /></button>}
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          <button className={`rounded-full px-3 py-1 text-xs font-medium border ${cat === "all" ? "bg-navy text-white border-navy" : "bg-white text-slate-600 border-slate-200 hover:border-teal"}`} onClick={() => setCat("all")}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={`rounded-full px-3 py-1 text-xs font-medium border ${cat === c.id ? "bg-navy text-white border-navy" : "bg-white text-slate-600 border-slate-200 hover:border-teal"}`} onClick={() => setCat(c.id)}>{c.label}</button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-[280px_1fr] gap-4">
        <div className="card p-3 h-fit lg:sticky lg:top-20">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-2 py-1.5">
            {query.trim() ? `Search results (${filtered.length})` : cat === "all" ? "All documentation" : CATEGORIES.find((c) => c.id === cat)?.label}
          </div>
          {filtered.length === 0 ? (
            <div className="p-4 text-sm text-slate-500">
              {query.trim() ? <>No articles match "<b>{query}</b>". Try a different word or clear the search.</> : "No articles in this category for your role."}
            </div>
          ) : (
            <ul className="space-y-0.5 max-h-[60vh] overflow-y-auto">
              {filtered.map((a) => (
                <li key={a.slug}>
                  <button
                    className={`w-full text-left rounded-lg px-2.5 py-2 text-[13px] transition ${activeSlug === a.slug ? "bg-teal/10 text-teal font-semibold" : "text-slate-700 hover:bg-slate-50"}`}
                    onClick={() => setActiveSlug(a.slug)}
                  >
                    <span className="block leading-snug">{a.title}</span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">{CATEGORIES.find((c) => c.id === a.category)?.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5 min-h-[400px]">
          {active ? (
            <div>
              <button className="link text-xs inline-flex items-center gap-1 mb-3" onClick={() => setActiveSlug(null)}><ChevronLeft size={13} /> Back to documentation</button>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-teal">{CATEGORIES.find((c) => c.id === active.category)?.label}</div>
              <h2 className="text-xl font-bold text-navy mt-1">{active.title}</h2>
              {active.summary && <p className="text-sm text-slate-500 mt-1 mb-4">{active.summary}</p>}
              <DocBody body={active.body} />
            </div>
          ) : (
            <div>
              <div className="flex items-start gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-teal/10 text-teal grid place-items-center shrink-0"><BookOpen size={20} /></div>
                <div>
                  <h2 className="text-lg font-bold text-navy">AftercareOS User Manual</h2>
                  <p className="text-sm text-slate-500">Pick a topic from the left, or search above. Content is filtered to your role ({ROLE_LABELS[me.role] || me.role}).</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {CATEGORIES.map((c) => {
                  const count = roleArticles.filter((a) => a.category === c.id).length;
                  if (!count) return null;
                  return (
                    <button key={c.id} className="text-left rounded-xl border border-slate-200 p-4 hover:border-teal hover:bg-teal/5 transition" onClick={() => { setCat(c.id); setQuery(""); }}>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-navy text-sm">{c.label}</span>
                        <ChevronRight size={15} className="text-slate-400" />
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{count} article{count === 1 ? "" : "s"}</div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600 flex gap-2">
                <Info size={16} className="text-teal shrink-0 mt-0.5" />
                <div>
                  Need a quick answer? Try searching for <b>warranty</b>, <b>claim</b>, <b>assign</b>, <b>repair</b>, <b>403</b> or <b>serial</b>.
                  {me.role !== "super_admin" && <> You can also open the <Link to="/portal" className="link">public customer portal</Link>.</>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showManage && isAdmin && (
        <Modal title="Manage documentation articles" onClose={() => { setShowManage(false); setEditing(null); }}>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {editing ? (
              <form onSubmit={saveArticle} className="space-y-3">
                <div><label className="label">Title</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                <div><label className="label">Slug</label><input className="input" required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
                <div><label className="label">Category</label>
                  <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select></div>
                <div><label className="label">Summary</label><input className="input" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
                <div><label className="label">Body (use ## for headings, - for bullets)</label><textarea className="input min-h-[140px]" required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></div>
                <div><label className="label">Visible to roles (none = all)</label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                      <label key={r} className="inline-flex items-center gap-1 text-xs text-slate-600">
                        <input type="checkbox" checked={form.roles.includes(r)} onChange={(e) => setForm({ ...form, roles: e.target.checked ? [...form.roles, r] : form.roles.filter((x: string) => x !== r) })} />
                        {ROLE_LABELS[r]}
                      </label>
                    ))}
                  </div></div>
                <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published</label>
                <div className="flex gap-2"><button className="btn-primary text-xs">Save article</button><button type="button" className="btn-ghost text-xs" onClick={() => setEditing(null)}>Cancel</button></div>
              </form>
            ) : (
              <>
                <button className="btn-primary text-xs" onClick={() => { setEditing({}); setForm({ slug: "", title: "", category: "features", summary: "", body: "", roles: [], published: true, order: 100 }); }}><Plus size={14} /> New article</button>
                {custom.length === 0 ? <p className="text-sm text-slate-500">No custom articles yet. Built-in articles are maintained in the app and cannot be deleted here.</p> : (
                  <ul className="space-y-2">
                    {custom.map((a) => (
                      <li key={a.id} className="flex items-center justify-between gap-2 border border-slate-200 rounded-lg p-2.5 text-sm">
                        <div className="min-w-0">
                          <div className="font-medium text-navy truncate">{a.title}</div>
                          <div className="text-xs text-slate-500">{a.category} · {a.published ? "published" : "draft"} · {a.slug}</div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button className="btn-ghost text-xs px-2 py-1" onClick={() => { setEditing(a); setForm({ ...a }); }}><Pencil size={13} /></button>
                          <button className="btn-danger text-xs px-2 py-1" onClick={() => deleteArticle(a.slug)}><Trash2 size={13} /></button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
