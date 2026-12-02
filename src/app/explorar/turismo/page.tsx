import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { AutoSelect } from "@/components/AutoSelect";
import { CrossSource } from "@/components/cruces/CrossSource";
import { How, Kpi } from "@/components/ui";
import { TurScatter } from "@/components/v8/Turismo";
import { EXPLORAR } from "@/lib/site";
import { getRadar, getVivienda } from "@/lib/cruces/data";
import { turismoCross, turismoSnap } from "@/lib/cruces/v8-data";
import { provinciaNames } from "@/lib/catalog";
import { muniHref } from "@/lib/place";

export const metadata: Metadata = {
  title: "Huella del turismo: viviendas turísticas y alquiler por municipio",
  description: "Viviendas turísticas por municipio (INE, experimental) frente a la evolución del alquiler (SERPAVI): dónde pesan más y si suben juntos.",
  alternates: { canonical: "/explorar/turismo" },
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sg = (x: number) => `${x >= 0 ? "+" : "−"}${n0.format(Math.abs(Math.round(x)))}`;
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const per = (p: string) => `${MES[+p.slice(5) - 1]} ${p.slice(0, 4)}`;

export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const sp = await searchParams; const R = getRadar(), V = getVivienda(), S = turismoSnap(); const X = turismoCross(R.munis as never);
  const prov = typeof sp.p === "string" && /^\d{2}$/.test(sp.p) && provinciaNames[sp.p] ? sp.p : "";
  const iL = S.periods.length - 1;
  const all = Object.entries(S.munis).filter(([c, r]) => R.munis[c] && r[1][iL] != null && r[2][iL] != null && (!prov || c.startsWith(prov)));
  const total = all.reduce((s, [, r]) => s + (r[1][iL] ?? 0), 0);
  const rows = all.filter(([, r]) => (r[1][iL] ?? 0) >= (prov ? 5 : 100)).map(([c, r]) => ({ c, n: R.munis[c][0], p: c.slice(0, 2), pct: r[2][iL]!, vt: r[1][iL]!, dr: X.pts.find((x) => x.c === c)?.dr ?? null })).sort((a, b) => b.pct - a.pct).slice(0, 15);
  const mx = Math.max(...rows.map((r) => r.pct), 0.1);
  const big = X.pts.filter((p) => p.vt1 >= 50 && (!prov || p.p === prov));
  const both = big.filter((p) => p.dv > 0 && p.dr > 0).length;
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/turismo" title="Huella del" highlight="turismo" lead="Pisos turísticos y alquiler, municipio a municipio." />
      <HubTabs items={EXPLORAR} current="/explorar/turismo" label="Explorar España" />
      <div className="mb-4"><AutoSelect name="p" label="Ámbito" value={prov}>
        <option value="">España</option>
        {Object.entries(provinciaNames).filter(([c]) => c !== "00").sort((a, b) => a[1].localeCompare(b[1], "es")).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
      </AutoSelect></div>
      <div className="dv-stagger grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Kpi size="md" icon="🧳" label={`Viviendas turísticas · ${per(S.periods[iL])}`} value={n0.format(total)} hint={prov ? provinciaNames[prov] : "España"} color="#ec4899" />
        <Kpi size="md" icon="🔗" label={`¿Suben juntos? España (${n0.format(X.pts.filter((p) => p.vt1 >= 50).length)} municipios)`} value={X.rho.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} hint="correlación de rangos: 0 = sin relación" color="#a78bfa" />
        <Kpi size="md" icon="↗️" label="Suben las dos" value={big.length ? `${n0.format((both / big.length) * 100)}` : "—"} unit="%" hint={`de ${n0.format(big.length)} municipios con ≥50: más pisos turísticos y alquiler más caro`} color="#f43f5e" />
      </div>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="card p-5">
          <h3 className="font-display text-lg font-bold">Cada punto, un municipio</h3>
          <p className="text-[13.5px] text-muted">{per(X.from)}→{per(X.to)} (viviendas turísticas) · {X.ry0}→{X.ry1} (alquiler){prov ? ` · ${provinciaNames[prov]} en color` : ""}</p>
          <div className="mt-2"><TurScatter pts={X.pts} hl="" prov={prov} from={X.from} to={X.to} label="Cambio de viviendas turísticas frente al cambio del alquiler mediano por municipio" /></div>
          <How><p>Mismo cálculo que en la ficha de cada municipio (pestaña Vivienda · Turismo): variación de viviendas turísticas de agosto a agosto y del alquiler mediano SERPAVI de vivienda colectiva; correlación de rangos de Spearman en municipios con 50 o más viviendas turísticas.</p></How>
        </section>
        <section className="card p-5">
          <h3 className="font-display text-lg font-bold">Donde más pesan</h3>
          <p className="text-[13.5px] text-muted">% de viviendas que son turísticas{prov ? "" : " · municipios con ≥100"}</p>
          <ol className="mt-3 space-y-2">
            {rows.map((x, i) => (
              <li key={x.c} className="grid grid-cols-[1.5rem_minmax(0,8.5rem)_1fr_3.4rem] items-center gap-2 text-[13.5px]">
                <span className="text-faint tabular-nums">{i + 1}</span>
                <Link href={`${muniHref(x.c, x.n)}/vivienda/turismo`} className="truncate text-text no-underline hover:underline">{x.n}</Link>
                <span className="h-2.5 rounded-full bg-surface-2" aria-hidden="true" title={x.dr != null ? `alquiler ${sg(x.dr)} %` : undefined}><i className="dv-barx block h-full rounded-full" style={{ width: `${(x.pct / mx) * 100}%`, background: "#ec4899" }} /></span>
                <span className="text-right tabular-nums">{n2.format(x.pct)} %</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <CrossSource
        sources={[
          { key: "ine", name: "Medición del número de viviendas turísticas en España (estadística experimental, tablas 39363 y 39366)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=39363", period: `${per(S.periods[0])} a ${per(S.periods[iL])}`, fetchedAt: S.fetchedAt, live: false },
          { key: "serpavi", period: `2011–${V.rentYear}`, fetchedAt: V.fetchedAt, live: false },
        ]}
        notes={["El ranking y la nube salen de la copia del repositorio (npm run turismo:data); la serie de cada municipio, en su ficha, se consulta en vivo.", "Correlación no implica causa: el alquiler depende también de salarios, oferta, población y regulación."]} />
    </div>
  );
}
