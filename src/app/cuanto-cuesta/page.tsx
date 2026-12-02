import type { Metadata } from "next";
import { CuantoCuesta, type Row } from "@/components/cruces/CuantoCuesta";
import { CrossSource } from "@/components/cruces/CrossSource";
import { getEuribor, getTasado, getVivienda, lastOf, latestTasado } from "@/lib/cruces/data";
import { provinciaNames } from "@/lib/catalog";
import { monthLabel } from "@/lib/cruces/format";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "¿Cuánto cuesta vivir aquí? Alquiler e hipoteca frente a la renta",
  description: "Qué parte de los ingresos de un hogar medio se va en el alquiler o en la cuota de la hipoteca en más de 2.500 municipios: SERPAVI, renta del INE, valor tasado y Euríbor.",
  alternates: { canonical: "/cuanto-cuesta" },
  openGraph: { title: "¿Cuánto cuesta vivir aquí? · DatoVivo", description: "El alquiler y la hipoteca de tu municipio, medidos con lo que gana un hogar de allí." },
};

export default async function CuantoCuestaPage() {
  const [eur, tas] = await Promise.all([getEuribor(), getTasado()]);
  const viv = getVivienda();
  const e = lastOf(eur.m); const tl = latestTasado(tas);
  const anyQ = tl["26"]?.q ?? Object.values(tl)[0]?.q;
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/cuanto-cuesta" title="¿Cuánto cuesta" highlight="vivir aquí?"
        lead="Lo que se paga de alquiler en tu municipio, medido con lo que ingresa un hogar típico de allí. Y lo que costaría la cuota de una hipoteca a los precios de tasación de tu provincia. El enlace guarda tu municipio y tus supuestos." />
      <CuantoCuesta data={{
        munis: viv.munis.map((r) => r.slice(0, 9) as Row), provNames: provinciaNames, tasado: tl, euribor: { v: e.v, label: monthLabel(e.k) },
        rentYear: viv.rentYear, rentaYear: viv.rentaYear,
      }} />
      <NextSteps from="/cuanto-cuesta" />
      <CrossSource
        sources={[
          { key: "serpavi", period: `${viv.rentYear} (vivienda colectiva: mediana, percentiles 25 y 75, superficie y nº de viviendas)`, fetchedAt: viv.fetchedAt, live: false },
          { key: "ine", name: "Atlas de Distribución de Renta de los Hogares (ADRH): renta neta media por hogar; Padrón continuo (nombres y códigos de municipio)", url: "https://www.ine.es/experimental/atlas/experimental_atlas.htm", period: String(viv.rentaYear), fetchedAt: viv.fetchedAt, live: false },
          { key: "tasado", period: `último trimestre publicado (${anyQ})`, fetchedAt: tas.fetchedAt, live: tas.live },
          { key: "euribor", period: `${monthLabel(e.k)} (${String(e.v).replace(".", ",")} %)`, fetchedAt: eur.fetchedAt, live: eur.live },
        ]}
        notes={[
          "El porcentaje compara el alquiler mediano (o la cuota) con la renta neta media de un hogar del municipio dividida entre 12. Los hogares que alquilan suelen ganar menos que la media, así que el esfuerzo real de quien alquila suele ser mayor.",
          "La referencia del 30 % de los ingresos es el umbral habitual de sobreesfuerzo en vivienda; no es un límite legal.",
          "Precio de compra estimado = valor tasado medio de vivienda libre de la provincia (€/m²) × superficie mediana de las viviendas alquiladas en el municipio. Es una aproximación: no tiene en cuenta el barrio, la antigüedad ni el estado de la vivienda, y no es una tasación.",
          "Cuota: préstamo francés a tipo variable con el Euríbor indicado más el diferencial, el plazo y la entrada que elijas (por defecto, 80 % financiado a 25 años con 0,8 puntos de diferencial y un 10 % de gastos). La cuota real cambiará con cada revisión del Euríbor.",
          "Madrid, Murcia, Navarra y Asturias usan el valor tasado de la comunidad (son uniprovinciales). Ceuta y Melilla no tienen valor tasado publicado.",
          "Solo aparecen los municipios con al menos 10 viviendas en alquiler en SERPAVI y con renta publicada por el INE; el cruce se hace por el código y el nombre oficial del municipio.",
        ]} />
    </div>
  );
}
