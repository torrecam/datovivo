import type { Metadata } from "next";
import Link from "next/link";
import { getRadar, validMuni } from "@/lib/cruces/data";
import { gemelos, GEMELO_FEATS, GEMELO_MIN_POP, viviendaOf } from "@/lib/cruces/ficha";
import { provinciaNames } from "@/lib/catalog";
import { muniHref } from "@/lib/place";
import { COMPARAR } from "@/lib/site";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { How } from "@/components/ui";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { MyPlaceLink } from "@/components/cruces/MyPlaceLink";
import { CrossSource } from "@/components/cruces/CrossSource";

export const metadata: Metadata = {
  title: "Municipio gemelo: los que más se parecen al tuyo",
  description: "Los municipios de otras provincias más parecidos al tuyo en tamaño, renta, alquiler, paro y esfuerzo para alquilar.",
  alternates: { canonical: "/comparar/gemelo" },
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });

export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const R = getRadar(); const code = validMuni((await searchParams).m, R.munis);
  const L = R.months.length - 1;
  const row = (c: string) => { const r = R.munis[c]; const v = viviendaOf(c); const paro = r[3][L];
    return { c, n: r[0], p: provinciaNames[r[1]] ?? r[1], pop: r[2], rent: v?.[3] ?? null, rh: v?.[8] ?? null, eff: v ? v[3] / (v[8] / 12) * 100 : null, p100: paro != null && paro >= 0 && r[2] ? paro / r[2] * 100 : null }; };
  const me = code ? row(code) : null;
  const tw = code ? gemelos(code, 6).map((g) => ({ ...row(g.code), sim: g.sim })) : [];
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/comparar/gemelo" title="Tu municipio" highlight="gemelo" lead="Los de otras provincias que más se le parecen en tamaño, renta, alquiler y paro." />
      <HubTabs items={COMPARAR} current="/comparar/gemelo" label="Comparar" />
      <div className="flex flex-wrap items-end gap-3"><MuniSearch current={me?.n ?? ""} path="/comparar/gemelo" label="Elige un municipio" />{me ? null : <MyPlaceLink to="/comparar/gemelo" className="dv-chip no-underline" />}</div>
      {me ? (
        tw.length ? (
          <section aria-labelledby="tw-t" className="mt-6">
            <h2 id="tw-t" className="font-display text-2xl font-bold">Gemelos de <Link href={muniHref(me.c, me.n)} className="text-accent">{me.n}</Link></h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tw.map((t) => (
                <li key={t.c}>
                  <Link href={muniHref(t.c, t.n)} className="card block h-full p-4 text-text no-underline hover:border-accent">
                    <span className="text-[12.5px] text-muted">{t.p}</span>
                    <b className="font-display block text-2xl">{t.n}</b>
                    <span className="mt-1 inline-flex rounded-full bg-surface-2 px-2.5 py-0.5 text-[13px] font-bold">{t.sim} % parecido</span>
                    <span className="mt-2 block text-[13px] text-muted">👥 {n0.format(t.pop ?? 0)} · 🏠 {t.rent != null ? n0.format(t.rent) : "—"} €/mes · 💶 {t.rh != null ? n0.format(t.rh) : "—"} €/año</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="card mt-4 overflow-x-auto p-2">
              <table className="w-full text-[14px] tabular-nums">
                <caption className="sr-only">Comparación de {me.n} con sus municipios gemelos</caption>
                <thead><tr className="text-left text-muted"><th className="p-2">Municipio</th><th className="p-2 text-right">Habitantes</th><th className="p-2 text-right">Alquiler €/mes</th><th className="p-2 text-right">Renta hogar €/año</th><th className="p-2 text-right">Esfuerzo %</th><th className="p-2 text-right">Parados /100 hab.</th></tr></thead>
                <tbody>
                  {[{ ...me, sim: null as number | null }, ...tw].map((t, i) => (
                    <tr key={t.c} className={`border-t border-border ${i === 0 ? "font-bold" : ""}`}>
                      <td className="p-2">{t.n} <span className="font-normal text-muted">· {t.p}</span></td>
                      <td className="p-2 text-right">{t.pop != null ? n0.format(t.pop) : "—"}</td><td className="p-2 text-right">{t.rent != null ? n0.format(t.rent) : "—"}</td>
                      <td className="p-2 text-right">{t.rh != null ? n0.format(t.rh) : "—"}</td><td className="p-2 text-right">{t.eff != null ? n1.format(t.eff) : "—"}</td><td className="p-2 text-right">{t.p100 != null ? n2.format(t.p100) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <How>Distancia entre cinco rasgos estandarizados ({GEMELO_FEATS.join(", ")}) entre los municipios de {n0.format(GEMELO_MIN_POP)} habitantes o más con todos los datos, siempre de otra provincia. Parecido = 100 / (1 + distancia). Es un cálculo de DatoVivo, no una estadística oficial.</How>
          </section>
        ) : <p className="card mt-6 p-5 text-muted">Hace falta alquiler, renta y paro publicados y al menos {n0.format(GEMELO_MIN_POP)} habitantes para buscar gemelos de {me.n}.</p>
      ) : <p className="mt-6 text-muted">Escribe un municipio para ver sus gemelos.</p>}
      <CrossSource sources={[
        { key: "sepe", period: "último mes publicado", fetchedAt: R.fetchedAt, live: false },
        { key: "serpavi", period: "último año publicado", fetchedAt: R.fetchedAt, live: false },
        { key: "ine", name: "Padrón continuo y Atlas de Distribución de Renta de los Hogares", url: "https://www.ine.es/experimental/atlas/experimental_atlas.htm", period: `padrón ${R.pobYear}`, fetchedAt: R.fetchedAt, live: false },
      ]} />
    </div>
  );
}
