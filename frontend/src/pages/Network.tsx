import { useEffect, useState } from "react";
import { api } from "../api";
import { PageTitle, Loading, ErrorBox } from "../components/ui";

export default function Network() {
  const [dealers, setDealers] = useState<any[]>([]); const [centres, setCentres] = useState<any[]>([]); const [techs, setTechs] = useState<any[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api("/dealers/"), api("/service-centres/"), api("/technicians/")])
      .then(([d, c, t]) => { setDealers(d.results || d); setCentres(c.results || c); setTechs(t.results || t); })
      .catch((e) => setErr(e.message)).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading />;
  return (
    <div>
      <PageTitle title="Dealers, service centres & technicians" sub="The service network behind every request." />
      {err && <ErrorBox msg={err} />}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-4"><h3 className="font-semibold mb-2">Dealers</h3>{dealers.map((d) => <div key={d.id} className="text-sm border-b border-slate-100 py-2">{d.name}<div className="text-slate-500 text-xs">{d.territory} · {d.verification_status}</div></div>)}</div>
        <div className="card p-4"><h3 className="font-semibold mb-2">Service centres</h3>{centres.map((c) => <div key={c.id} className="text-sm border-b border-slate-100 py-2">{c.name}<div className="text-slate-500 text-xs">{c.service_regions} · capacity {c.capacity_per_day}/day</div></div>)}</div>
        <div className="card p-4"><h3 className="font-semibold mb-2">Technicians</h3>{techs.map((t) => <div key={t.id} className="text-sm border-b border-slate-100 py-2">{t.name}<div className="text-slate-500 text-xs">{t.skills}</div></div>)}</div>
      </div>
    </div>
  );
}
