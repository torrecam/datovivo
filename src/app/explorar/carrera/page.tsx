import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { CrossSource } from "@/components/cruces/CrossSource";
import { BarRace } from "@/components/v9/BarRace";
import { ProvSelect, provParam } from "@/components/v9/ProvSelect";
import { EXPLORAR } from "@/lib/site";
import { raceData } from "@/lib/cruces/v9-data";
import { provinciaNames } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "La carrera: población de provincias y municipios desde 1996",
  description: "Carrera de barras animada con las cifras oficiales del padrón (INE) de 1996 a hoy: provincias de España o municipios de cada provincia.",
  alternates: { canonical: "/explorar/carrera" },
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });

export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const p = provParam((await searchParams).p); const D = raceData(p);
  const L = D.years.length - 1;
  const gain = [...D.items].filter((x) => x.v[0] > 0).sort((a, b) => b.v[L] / b.v[0] - a.v[L] / a.v[0]);
  const top = gain[0], low = gain.at(-1);
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/carrera" title="La" highlight="carrera" lead={p ? `Los municipios de ${provinciaNames[p]}, año a año.` : "Las 52 provincias, año a año desde 1996."} />
      <HubTabs items={EXPLORAR} current="/explorar/carrera" label="Explorar España" />
      <ProvSelect value={p} all="España (provincias)" />
      <section className="card dv-topline p-4 sm:p-5" style={{ "--c": "#818cf8" } as React.CSSProperties}>
        <BarRace years={D.years} items={D.items} label={`Población por ${p ? "municipio" : "provincia"}, ${D.years[0]}–${D.years[L]}`} />
        {top && low ? <p className="mt-3 text-[14px] text-muted">Más crece: <b className="text-ok">{top.n} {top.v[L] >= top.v[0] ? "+" : "−"}{n0.format(Math.abs((top.v[L] / top.v[0] - 1) * 100))} %</b> · más cae: <b className="text-danger">{low.n} {low.v[L] >= low.v[0] ? "+" : "−"}{n0.format(Math.abs((low.v[L] / low.v[0] - 1) * 100))} %</b> <span className="text-faint">({D.years[0]}–{D.years[L]}{p ? ", entre los 40 mayores" : ""})</span></p> : null}
      </section>
      <CrossSource sources={[{ key: "ine", name: "Cifras oficiales de población de los municipios: revisión del padrón (tabla 29005)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=29005", period: `${D.years[0]}–${D.years[L]} (sin 1997: no hubo revisión)`, fetchedAt: D.fetchedAt, live: false }]}
        notes={["Provincia = suma de sus municipios en la revisión del padrón de cada año. Entre dos años, la animación interpola los valores.", "Copia del repositorio regenerada con npm run vaciado:data (la tabla completa pesa ~30 MB); la ficha de cada municipio consulta su serie en vivo."]} />
    </div>
  );
}
