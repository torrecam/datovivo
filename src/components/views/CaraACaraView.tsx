import { CaraACara } from "@/components/viz/CaraACara";
import { nameMap } from "@/components/viz/indicators";
import { VizSource } from "@/components/viz/VizSource";
import { getProvincial, getTableInfos, T } from "@/lib/viz/data";
import { compactFaceOff } from "@/lib/viz/faceoff";
import geo from "@/data/viz/mapa-provincias.json";


export async function CaraACaraView() {
  const [d, tables] = await Promise.all([getProvincial(), getTableInfos([T.popProv, T.edad, T.enve, T.esp, T.paro])]);
  const data = compactFaceOff(d, nameMap(d));
  return (
    <div>
      <div><CaraACara data={data} geo={geo} /></div>
      <VizSource tables={tables} fetchedAt={d.fetchedAt} live={d.live} map
        notes={[
          "El marcador es un recurso de Powstats: cuenta en cuántos indicadores una provincia está en mejor posición (habitantes no puntúa). No es una estadística oficial ni un juicio sobre la calidad de vida.",
          "Cada indicador usa el último periodo publicado, que puede diferir entre indicadores (anual o trimestral).",
          "Paro: estimación trimestral de la EPA; en provincias pequeñas tiene un error de muestreo apreciable.",
        ]} />
    </div>
  );
}
