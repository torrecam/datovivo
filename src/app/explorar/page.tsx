import type { Metadata } from "next";
import Link from "next/link";
import { getProvincial, getPyramid } from "@/lib/viz/data";
import { getCalor } from "@/lib/cruces/calor";
import { turismoSnap } from "@/lib/cruces/v8-data";
import { getIpc, getMig, migOf, raceData } from "@/lib/cruces/v9-data";
import { getPanelData } from "@/lib/data/panel";
import { EXPLORAR, TOPICS } from "@/lib/site";
import { dotMapData, getEmpleo, getReloj } from "@/lib/cruces/v10-data";
import { LiveRail } from "@/components/v10/LiveRail";
import { every } from "@/lib/every";
import { fixName } from "@/components/viz/indicators";
import { PageHeader } from "@/components/PageHeader";
import { Spark } from "@/components/Spark";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Explorar España: gráficas animadas de población, vivienda, precios, trabajo y clima",
  description: "España de un vistazo con datos oficiales: medio siglo provincia a provincia, la pirámide de 1971 a 2076, los días de calor y el panel de cada comunidad.",
  alternates: { canonical: "/explorar" },
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });

export default async function ExplorarPage() {
  const [prov, pyr, panel] = await Promise.all([getProvincial(), getPyramid(), getPanelData("00").catch(() => null)]);
  const K = getCalor();
  // Mapa: provincia que más ha crecido en población desde el primer año de la serie
  const pv = prov.pop.values; const L = prov.pop.labels;
  const grow = prov.provinces.filter((p) => p.code !== "00").map((p) => { const s = pv[p.code] ?? []; const a = s.find((x) => x != null), b = [...s].reverse().find((x) => x != null); return { p, g: a && b ? (b / a - 1) * 100 : null }; })
    .filter((x) => x.g != null).sort((a, b) => b.g! - a.g!);
  // Pirámide: peso de los 65+ en el último año observado y en el último proyectado
  const share65 = (i: number) => { let t = 0, o = 0; for (const s of [pyr.men[i], pyr.women[i]]) s.forEach((v, age) => { t += v; if (age >= 65) o += v; }); return (o / t) * 100; };
  const iObs = pyr.years.indexOf(pyr.obsLast), iEnd = pyr.years.length - 1;
  const avg = (k: "d35a" | "d35b") => Object.values(K.prov).reduce((s, x) => s + x[k], 0) / Object.keys(K.prov).length;
  const mean = Object.keys(K.prov).length ? K.prov[Object.keys(K.prov)[0]].series.map((_, i) => Object.values(K.prov).reduce((s, x) => s + (x.series[i] ?? 0), 0) / Object.keys(K.prov).length) : [];
  const [ipc, mig] = await Promise.all([getIpc(), getMig()]);
  const race = raceData(""); const rL = race.years.length - 1; const rTop = [...race.items].sort((a, b) => b.v[rL] / b.v[0] - a.v[rL] / a.v[0])[0];
  const mY = migOf(mig, "28").years.at(-1)!; const mTop = Object.entries(mY.net).sort((a, b) => b[1] - a[1])[0]; const mNames = migOf(mig, "28").names;
  const ipcPeak = ipc.s.reduce((a, b) => (b[1] > a[1] ? b : a));
  const TS = turismoSnap(); const tL = TS.periods.length - 1;
  const vtSum = (i: number) => Object.values(TS.munis).reduce((s, r) => s + (r[1][i] ?? 0), 0);
  const [E, RJ] = await Promise.all([getEmpleo(), getReloj()]); const DM = dotMapData();
  const eL = E.q.length - 1; const serv = (E.s["00"][eL][3]! / E.s["00"][0][3]! - 1) * 100;
  const b12 = RJ.b["00"].slice(-12).reduce<number>((a, x) => a + (x ?? 0), 0), d12 = RJ.d["00"].slice(-12).reduce<number>((a, x) => a + (x ?? 0), 0);
  const facts: Record<string, { big: string; unit: string; cap: string; viz?: { v: number[]; kind: "line" | "bars" } }> = {
    "/explorar/mapa": grow[0] ? { big: `+${n0.format(grow[0].g!)}`, unit: "%", cap: `${fixName(grow[0].p.name)}, la provincia que más ha crecido (${L[0]}–${L[L.length - 1]})`, viz: { v: (pv["00"] ?? []).filter((x): x is number => x != null), kind: "line" } } : { big: "52", unit: "provincias", cap: "" },
    "/explorar/piramide": { big: n1.format(share65(iObs)), unit: "% con 65+", cap: `en ${pyr.obsLast}; en ${pyr.years[iEnd]}, ${n1.format(share65(iEnd))} % según el INE`, viz: { v: pyr.years.map((_, i) => share65(i)), kind: "line" } },
    "/explorar/calor": { big: n1.format(avg("d35b")), unit: "días ≥35 °C", cap: `al año en una capital media; eran ${n1.format(avg("d35a"))} en 1961-1990`, viz: { v: mean, kind: "bars" } },
    "/explorar/turismo": { big: n0.format(vtSum(tL)), unit: "viviendas turísticas", cap: `en España (${TS.periods[tL].slice(5)}/${TS.periods[tL].slice(0, 4)}, INE experimental)`, viz: { v: TS.periods.map((_, i) => vtSum(i)), kind: "bars" } },
    "/explorar/carrera": { big: `+${n0.format((rTop.v[rL] / rTop.v[0] - 1) * 100)}`, unit: "%", cap: `${rTop.n}, la provincia que más crece en el padrón (${race.years[0]}–${race.years[rL]})`, viz: { v: rTop.v, kind: "line" } },
    "/explorar/migraciones": { big: `+${n0.format(mTop[1])}`, unit: "personas", cap: `${mNames[mTop[0]]}, la que más gana con las mudanzas entre provincias (${mY.y})` },
    "/explorar/espiral": { big: n1.format(ipcPeak[1]), unit: "% de IPC", cap: `el máximo desde 1962 (${ipcPeak[0].slice(5)}/${ipcPeak[0].slice(0, 4)}); hoy ${n1.format(ipc.s.at(-1)![1])} %`, viz: { v: ipc.s.slice(-240).map((x) => x[1]), kind: "line" } },
    "/explorar/burbujas": { big: "2011", unit: "→ hoy", cap: "habitantes y alquiler de los municipios grandes, año a año" },
    "/explorar/puntos": { big: n0.format(DM.down), unit: "municipios", cap: `tienen menos habitantes que en ${DM.d.years[0]} (de ${n0.format(DM.total)})` },
    "/explorar/reloj": { big: every((365.2425 * 86400) / b12), unit: "", cap: `nace un bebé en España; muere una persona cada ${every((365.2425 * 86400) / d12)}` },
    "/explorar/empleo": { big: `+${n0.format(serv)}`, unit: "%", cap: `ocupados en servicios desde ${E.q[0].slice(0, 4)} (EPA)`, viz: { v: E.s["00"].map((r) => r.reduce<number>((a, x) => a + (x ?? 0), 0)), kind: "line" } },
    "/explorar/comunidades": panel ? { big: n2.format(panel.paro.latest.value), unit: "% de paro", cap: `en España (EPA, ${panel.paro.latest.label}); IPC ${n1.format(panel.ipc.latest.value)} % (${panel.ipc.latest.label})`, viz: { v: panel.paro.rows.map((r) => r.spain).filter((x): x is number => x != null), kind: "line" } } : { big: "19", unit: "comunidades y ciudades", cap: "" },
  };
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar" title="Explorar" highlight="España" lead="El país de un vistazo, sin elegir municipio." />
      <section aria-labelledby="mov-t" className="mb-10">
        <div className="mb-3 flex items-end justify-between gap-2"><h2 id="mov-t" className="dv-h2 flex items-center gap-2.5"><span className="dv-anim" style={{ "--c": "#f43f5e" } as React.CSSProperties} aria-hidden="true">▶</span>En movimiento</h2><span className="text-[13px] text-muted">{EXPLORAR.filter((e) => e.anim).length} gráficas animadas</span></div>
        <LiveRail />
      </section>
      {TOPICS.map((tp) => { const items = EXPLORAR.filter((e) => e.topic === tp); if (!items.length) return null; return (
        <section key={tp} aria-labelledby={`tp-${tp}`} className="mb-10">
          <h2 id={`tp-${tp}`} className="dv-h2 mb-3 text-[1.6rem]">{tp}</h2>
          <ul className="dv-stagger grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((e) => { const f = facts[e.href]; return (
              <li key={e.href} className="dv-scrollin">
                <Link href={e.href} className="dv-hub h-full min-h-[15rem]" style={{ "--c": e.color } as React.CSSProperties}>
                  <span className="flex items-center justify-between gap-2"><span aria-hidden="true" className="text-4xl">{e.icon}</span>{e.anim ? <span className="dv-badge-anim"><i aria-hidden="true">▶</i>animada</span> : null}</span>
                  <span className="font-display mt-1 text-2xl font-bold">{e.title}</span>
                  <span className="text-[14.5px] text-muted">{e.desc}</span>
                  {f ? <><span className="dv-bignum mt-3 text-4xl"><span data-count="">{f.big}</span>{f.unit ? <small className="ml-1.5 text-base font-semibold text-muted">{f.unit}</small> : null}</span>
                  <span className="text-[13.5px] text-muted">{f.cap}</span>
                  {f.viz ? <span className="mt-auto block pt-3"><Spark v={f.viz.v} kind={f.viz.kind} color={e.color} h={40} /></span> : null}</> : null}
                </Link>
              </li>
            ); })}
          </ul>
        </section>
      ); })}
      <p className="mt-6 text-sm text-muted">¿Buscas tu municipio? <Link href="/municipio" className="font-semibold text-accent">Abre su ficha →</Link> · ¿Dos provincias o Europa? <Link href="/comparar" className="font-semibold text-accent">Comparar →</Link></p>
      <p className="mt-6 border-t border-border pt-3 text-[12.5px] text-muted">📊 Fuentes: INE (padrón, ECP, proyecciones, EPA, IPC, EMN, EDeS, EMCR) · MIVAU (SERPAVI) · Wikidata (CC0) · IGN (CC BY 4.0) · Open-Meteo/ERA5 (Copernicus C3S, CC BY 4.0) · Elaboración propia con datos extraídos del sitio web del INE: <a href="https://www.ine.es" className="underline text-accent" rel="noopener noreferrer">www.ine.es</a></p>
    </div>
  );
}
