import type { Metadata } from "next";
import { ProvinceMap } from "@/components/viz/ProvinceMap";
import { VizSource } from "@/components/viz/VizSource";
import { getProvincial, getTableInfos, T } from "@/lib/viz/data";
import geo from "@/data/viz/mapa-provincias.json";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "España se mueve: mapa provincial",
  description: "Mapa animado de las 52 provincias: población desde 1971, edad media, envejecimiento, esperanza de vida y paro.",
};

export default async function MapaPage() {
  const [d, tables] = await Promise.all([getProvincial(), getTableInfos([T.popProv, T.edad, T.enve, T.esp, T.paro])]);
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <p className="dv-eyebrow">España se mueve</p>
      <h1 className="dv-display mt-2 max-w-4xl text-4xl sm:text-6xl">Medio siglo de cambios, <span className="dv-grad">provincia a provincia</span></h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">Elige un indicador y pulsa reproducir. Toca una provincia para ver su evolución frente a la media de España y su puesto en el ranking.</p>
      <div className="mt-6"><ProvinceMap data={d} geo={geo} /></div>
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
