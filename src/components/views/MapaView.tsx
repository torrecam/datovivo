import { ProvinceMap } from "@/components/viz/ProvinceMap";
import { VizSource } from "@/components/viz/VizSource";
import { getProvincial, getTableInfos, T } from "@/lib/viz/data";
import geo from "@/data/viz/mapa-provincias.json";


export async function MapaView() {
  const [d, tables] = await Promise.all([getProvincial(), getTableInfos([T.popProv, T.edad, T.enve, T.esp, T.paro])]);
  return (
    <div>
      <div><ProvinceMap data={d} geo={geo} /></div>
      <VizSource tables={tables} fetchedAt={d.fetchedAt} live={d.live} map
        notes={[
          "Población a 1 de enero (Estadística Continua de Población); el índice compara cada año con el primer año de la serie (1971 = 100).",
          "La esperanza de vida no tiene total nacional en la tabla provincial usada, por eso no aparece la referencia de España en ese indicador.",
          "Paro: estimación trimestral de la EPA; en provincias pequeñas tiene un error de muestreo apreciable.",
          "Ceuta y Melilla se dibujan a su tamaño real y apenas se ven; puedes elegirlas en el selector.",
        ]} />
    </div>
  );
}
