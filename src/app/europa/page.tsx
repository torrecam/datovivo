import type { Metadata } from "next";
import { Europa } from "@/components/cruces/Europa";
import { CrossSource } from "@/components/cruces/CrossSource";
import { getEuropa } from "@/lib/cruces/data";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "Tu región en Europa: comparada con las regiones de la UE",
  description: "Tu comunidad autónoma entre las regiones NUTS 2 de la Unión Europea en PIB por habitante, paro, edad mediana, esperanza de vida y estudios superiores, con sus regiones gemelas.",
  alternates: { canonical: "/europa" },
  openGraph: { title: "Tu región en Europa · DatoVivo", description: "¿A qué región europea se parece la tuya? Cinco indicadores de Eurostat." },
};

export default async function EuropaPage() {
  const d = await getEuropa();
  const y = Object.values(d.years).sort();
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/europa" title="Tu región" highlight="en Europa"
        lead={`Las ${d.regions.length} regiones de la Unión Europea (NUTS 2) con datos completos en cinco indicadores de Eurostat. ¿Dónde queda la tuya y a qué región europea se parece más?`} />
      <Europa data={{ regions: d.regions, eu: d.eu, years: d.years }} />
      <NextSteps from="/europa" />
      <CrossSource
        sources={[{ key: "eurostat", period: `último año disponible de cada serie (${y[0]}–${y[y.length - 1]}); media UE-27 de las mismas series nacionales`, fetchedAt: d.fetchedAt, live: d.live }]}
        notes={[
          "Las regiones NUTS 2 de España son las comunidades y ciudades autónomas. Cada indicador usa su último año publicado, que puede no coincidir entre indicadores.",
          "Las «regiones gemelas» y los puestos son un cálculo de DatoVivo: distancia euclídea entre los cinco indicadores estandarizados (media 0, desviación 1). No es una estadística oficial ni un juicio sobre la calidad de vida.",
          "La media UE-27 de edad mediana y esperanza de vida procede de las series nacionales de Eurostat (demo_pjanind y demo_mlexpec), porque las regionales no la publican.",
          "Nombres de las regiones tal como los publica Eurostat (en la lengua del país).",
        ]} />
    </div>
  );
}
