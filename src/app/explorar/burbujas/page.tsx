import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { CrossSource } from "@/components/cruces/CrossSource";
import { Bubbles } from "@/components/v9/Bubbles";
import { ProvSelect, provParam } from "@/components/v9/ProvSelect";
import { EXPLORAR } from "@/lib/site";
import { bubbleData } from "@/lib/cruces/v9-data";
import { getVivienda } from "@/lib/cruces/data";
import { vaciadoSnap } from "@/lib/cruces/v8-data";
import { provinciaNames } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Alquiler en movimiento: tamaño y alquiler de los municipios, 2011–hoy",
  description: "Burbujas animadas: habitantes (INE, padrón) frente al alquiler mediano (SERPAVI, MIVAU) de cada municipio, año a año.",
  alternates: { canonical: "/explorar/burbujas" },
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });

export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string; m?: string }> }) {
  const sp = await searchParams; const p = provParam(sp.p); const D = bubbleData(p); const V = getVivienda(), S = vaciadoSnap();
  const hl = typeof sp.m === "string" && D.pts.some((x) => x.c === sp.m) ? sp.m : D.pts.find((x) => x.c === "26089")?.c ?? D.pts[0]?.c;
  const L = D.years.length - 1;
  const ch = D.pts.filter((x) => x.rent[0] != null && x.rent[L] != null).map((x) => ({ x, d: (x.rent[L]! / x.rent[0]! - 1) * 100 })).sort((a, b) => b.d - a.d);
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/burbujas" title="Alquiler en" highlight="movimiento" lead={p ? `Municipios de ${provinciaNames[p]} con alquiler publicado.` : "Los municipios de 40.000 habitantes o más."} />
      <HubTabs items={EXPLORAR} current="/explorar/burbujas" label="Explorar España" />
      <ProvSelect value={p} all="España (≥40.000 hab.)" />
      <section className="card dv-topline p-4 sm:p-5" style={{ "--c": "#f472b6" } as React.CSSProperties}>
        {D.pts.length ? <Bubbles years={D.years} pts={D.pts} hl={hl} label={`Habitantes frente a alquiler mediano por municipio, ${D.years[0]}–${D.years[L]}`} /> : <p className="text-muted">Sin datos suficientes.</p>}
        {ch.length > 1 ? <p className="mt-3 text-[14px] text-muted">Toca una burbuja para seguir su rastro. Más sube el alquiler ({D.years[0]}–{D.years[L]}): <b className="text-text">{ch[0].x.n} +{n0.format(ch[0].d)} %</b> · menos: <b className="text-text">{ch.at(-1)!.x.n} {ch.at(-1)!.d >= 0 ? "+" : "−"}{n0.format(Math.abs(ch.at(-1)!.d))} %</b></p> : null}
      </section>
      <CrossSource sources={[
        { key: "serpavi", period: `${D.years[0]}–${V.rentYear}`, fetchedAt: V.fetchedAt, live: false },
        { key: "ine", name: "Cifras oficiales de población de los municipios: revisión del padrón (tabla 29005)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=29005", period: `${D.years[0]}–${D.years[L]}`, fetchedAt: S.fetchedAt, live: false },
      ]} notes={["Alquiler: mediana de vivienda colectiva de los contratos con fianza depositada (SERPAVI). Si a un municipio le falta un año, se mantiene el valor más cercano.", "Copias del repositorio (npm run cruces:data y npm run vaciado:data): SERPAVI pesa ~37 MB y el padrón ~30 MB."]} />
    </div>
  );
}
