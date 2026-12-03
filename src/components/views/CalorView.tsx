import { Calor } from "@/components/cruces/Calor";
import { CrossSource } from "@/components/cruces/CrossSource";
import { getCalor } from "@/lib/cruces/calor";
import { getTableInfos, T } from "@/lib/viz/data";
import { provinciaNames } from "@/lib/catalog";
import geo from "@/data/viz/mapa-provincias.json";


/** Más calor, más mayores (52 provincias). */
export async function CalorView() {
  const K = getCalor(); const tables = await getTableInfos([T.popProv]);
  return (
    <div>
      <Calor data={{ prov: K.prov, first: K.first, last: K.last, names: provinciaNames, geo }} />
      <CrossSource
        sources={[
          { key: "openmeteo", period: `${K.first}–${K.last}, temperaturas diarias en las 52 capitales (${K.model})`, fetchedAt: K.fetchedAt, live: false },
          { key: "ine", name: "Estadística Continua de Población: población por edad simple y provincia", url: tables[0]?.url ?? "https://www.ine.es", period: `1 de enero de ${(K.agesDate ?? "").slice(0, 4)}`, fetchedAt: K.agesFetchedAt, live: false },
        ]}
        ineTables={tables}
        notes={[
          "Generado con datos de Open-Meteo.com (CC BY 4.0) a partir del reanálisis ERA5 del Copernicus Climate Change Service. Ni la Comisión Europea ni el ECMWF responden del uso que se haga de esta información.",
          "Periodos de 30 años: 1961-1990 (referencia climática clásica) y los 30 últimos completos. Día de calor extremo: máxima ≥ 35 °C; noche tropical: mínima ≥ 20 °C.",
          "«Doble riesgo»: provincias por encima de la mediana provincial en porcentaje de 65 años o más y en días de 35 °C ganados.",
          "Instantánea anual guardada en Powstats (la API gratuita de Open-Meteo limita las consultas); se regenera cada enero con `npm run calor:data`.",
        ]} />
    </div>
  );
}
