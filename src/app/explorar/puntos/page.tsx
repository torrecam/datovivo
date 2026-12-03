import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { CrossSource } from "@/components/cruces/CrossSource";
import { Stage } from "@/components/v10/Stage";
import { DotMap } from "@/components/v10/DotMap";
import { EXPLORAR } from "@/lib/site";
import { dotMapData } from "@/lib/cruces/v10-data";
import { getRadar } from "@/lib/cruces/data";

export const metadata: Metadata = {
  title: "España, punto a punto: los 8.100 municipios de 1996 a hoy",
  description: "Mapa de puntos animado con el padrón de cada municipio (INE): dónde crece y dónde se vacía España, año a año.",
  alternates: { canonical: "/explorar/puntos" },
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });

export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const m = (await searchParams).m; const D = dotMapData(); const hl = m && /^\d{5}$/.test(m) && D.d.codes.includes(m) ? m : undefined;
  const R = getRadar(); const Y = D.d.years;
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/puntos" title="España," highlight="punto a punto" lead={`${n0.format(D.total)} municipios, de ${Y[0]} a ${Y.at(-1)}.`} />
      <HubTabs items={EXPLORAR} current="/explorar/puntos" label="Explorar España" />
      <Stage title={`Cada punto, un municipio${hl ? ` · ${R.munis[hl]?.[0]}` : ""}`} source={`INE, padrón ${Y[0]}–${Y.at(-1)} · Wikidata (CC0) · IGN (CC BY 4.0)`} color="#14b8a6" hero>
        <DotMap d={D.d} hl={hl} />
      </Stage>
      <p className="mt-4 text-[15px]"><b className="dv-bignum text-[24px] text-danger">{n0.format(D.down)}</b> municipios tienen hoy menos habitantes que en {Y[0]} ({n0.format((D.down / D.total) * 100)} %) y <b>{n0.format(D.half)}</b> han perdido la mitad o más.</p>
      <CrossSource sources={[
        { key: "ine", name: "Cifras oficiales de población de los municipios: revisión del padrón (tabla 29005)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=29005", period: `${Y[0]}–${Y.at(-1)} (sin 1997)`, fetchedAt: D.fetchedAt, live: false },
        { key: "wikidata", period: "coordenadas del núcleo de cada municipio", fetchedAt: D.fetchedAt, live: false },
        { key: "ign", period: "límites provinciales", fetchedAt: D.fetchedAt, live: false },
      ]} notes={["Área del punto proporcional a los habitantes; color, cambio frente al primer año. Entre dos años, la animación interpola.", "El padrón se envía al navegador redondeado en escala logarítmica (±2 %) para que el mapa pese poco; las cifras exactas están en la ficha de cada municipio.", "Coordenadas de Wikidata (CC0) proyectadas como el mapa de provincias del IGN; copia regenerada con npm run v10:data."]} />
    </div>
  );
}
