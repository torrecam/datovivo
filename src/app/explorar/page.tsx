import type { Metadata } from "next";
import Link from "next/link";
import { getProvincial, getPyramid } from "@/lib/viz/data";
import { getCalor } from "@/lib/cruces/calor";
import { turismoSnap } from "@/lib/cruces/v8-data";
import { getIpc, getMig, migOf, raceData } from "@/lib/cruces/v9-data";
import { getPanelData } from "@/lib/data/panel";
import { EXPLORAR } from "@/lib/site";
import { fixName } from "@/components/viz/indicators";
import { PageHeader } from "@/components/PageHeader";
import { Spark } from "@/components/Spark";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Explorar España: mapa, pirámide, calor, turismo, carrera, migraciones, inflación y comunidades",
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
  const facts: Record<string, { big: string; unit: string; cap: string; viz?: { v: number[]; kind: "line" | "bars" } }> = {
    "/explorar/mapa": grow[0] ? { big: `+${n0.format(grow[0].g!)}`, unit: "%", cap: `${fixName(grow[0].p.name)}, la provincia que más ha crecido (${L[0]}–${L[L.length - 1]})`, viz: { v: (pv["00"] ?? []).filter((x): x is number => x != null), kind: "line" } } : { big: "52", unit: "provincias", cap: "" },
    "/explorar/piramide": { big: n1.format(share65(iObs)), unit: "% con 65+", cap: `en ${pyr.obsLast}; en ${pyr.years[iEnd]}, ${n1.format(share65(iEnd))} % según el INE`, viz: { v: pyr.years.map((_, i) => share65(i)), kind: "line" } },
    "/explorar/calor": { big: n1.format(avg("d35b")), unit: "días ≥35 °C", cap: `al año en una capital media; eran ${n1.format(avg("d35a"))} en 1961-1990`, viz: { v: mean, kind: "bars" } },
    "/explorar/turismo": { big: n0.format(vtSum(tL)), unit: "viviendas turísticas", cap: `en España (${TS.periods[tL].slice(5)}/${TS.periods[tL].slice(0, 4)}, INE experimental)`, viz: { v: TS.periods.map((_, i) => vtSum(i)), kind: "bars" } },
    "/explorar/carrera": { big: `+${n0.format((rTop.v[rL] / rTop.v[0] - 1) * 100)}`, unit: "%", cap: `${rTop.n}, la provincia que más crece en el padrón (${race.years[0]}–${race.years[rL]})`, viz: { v: rTop.v, kind: "line" } },
    "/explorar/migraciones": { big: `+${n0.format(mTop[1])}`, unit: "personas", cap: `${mNames[mTop[0]]}, la que más gana con las mudanzas entre provincias (${mY.y})` },
    "/explorar/espiral": { big: n1.format(ipcPeak[1]), unit: "% de IPC", cap: `el máximo desde 1962 (${ipcPeak[0].slice(5)}/${ipcPeak[0].slice(0, 4)}); hoy ${n1.format(ipc.s.at(-1)![1])} %`, viz: { v: ipc.s.slice(-240).map((x) => x[1]), kind: "line" } },
    "/explorar/burbujas": { big: "2011", unit: "→ hoy", cap: "habitantes y alquiler de los municipios grandes, año a año" },
    "/explorar/comunidades": panel ? { big: n2.format(panel.paro.latest.value), unit: "% de paro", cap: `en España (EPA, ${panel.paro.latest.label}); IPC ${n1.format(panel.ipc.latest.value)} % (${panel.ipc.latest.label})`, viz: { v: panel.paro.rows.map((r) => r.spain).filter((x): x is number => x != null), kind: "line" } } : { big: "19", unit: "comunidades y ciudades", cap: "" },
  };
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar" title="Explorar" highlight="España" lead="El país de un vistazo, sin elegir municipio." />
      <ul className="dv-stagger grid gap-4 md:grid-cols-2">
        {EXPLORAR.map((e) => { const f = facts[e.href]; return (
          <li key={e.href}>
            <Link href={e.href} className="dv-hub h-full min-h-[17rem]" style={{ "--c": e.color } as React.CSSProperties}>
              <span aria-hidden="true" className="text-4xl">{e.icon}</span>
              <span className="font-display mt-1 text-2xl font-bold sm:text-3xl">{e.title}</span>
              <span className="text-[14.5px] text-muted">{e.desc}</span>
              <span className="dv-bignum mt-3 text-5xl"><span data-count="">{f.big}</span><small className="ml-1.5 text-base font-semibold text-muted">{f.unit}</small></span>
              <span className="text-[13.5px] text-muted">{f.cap}</span>
              {f.viz ? <span className="mt-auto block pt-3"><Spark v={f.viz.v} kind={f.viz.kind} color={e.color} h={44} /></span> : null}
            </Link>
          </li>
        ); })}
      </ul>
      <p className="mt-6 text-sm text-muted">¿Buscas tu municipio? <Link href="/municipio" className="font-semibold text-accent">Abre su ficha →</Link> · ¿Dos provincias o Europa? <Link href="/comparar" className="font-semibold text-accent">Comparar →</Link></p>
      <p className="mt-6 border-t border-border pt-3 text-[12.5px] text-muted">📊 Fuentes: INE (ECP, proyecciones, EPA, IPC) · Open-Meteo/ERA5 (Copernicus C3S, CC BY 4.0) · Elaboración propia con datos extraídos del sitio web del INE: <a href="https://www.ine.es" className="underline text-accent" rel="noopener noreferrer">www.ine.es</a></p>
    </div>
  );
}
