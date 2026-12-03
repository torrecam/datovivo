import { Europa } from "@/components/cruces/Europa";
import { CrossSource } from "@/components/cruces/CrossSource";
import { getEuropa } from "@/lib/cruces/data";


export async function EuropaView() {
  const d = await getEuropa();
  const y = Object.values(d.years).sort();
  return (
    <div>
      <Europa data={{ regions: d.regions, eu: d.eu, years: d.years }} />
      <CrossSource
        sources={[{ key: "eurostat", period: `último año disponible de cada serie (${y[0]}–${y[y.length - 1]}); media UE-27 de las mismas series nacionales`, fetchedAt: d.fetchedAt, live: d.live }]}
        notes={[
          "Las regiones NUTS 2 de España son las comunidades y ciudades autónomas. Cada indicador usa su último año publicado, que puede no coincidir entre indicadores.",
          "Las «regiones gemelas» y los puestos son un cálculo de Powstats: distancia euclídea entre los cinco indicadores estandarizados (media 0, desviación 1). No es una estadística oficial ni un juicio sobre la calidad de vida.",
          "La media UE-27 de edad mediana y esperanza de vida procede de las series nacionales de Eurostat (demo_pjanind y demo_mlexpec), porque las regionales no la publican.",
          "Nombres de las regiones tal como los publica Eurostat (en la lengua del país).",
        ]} />
    </div>
  );
}
