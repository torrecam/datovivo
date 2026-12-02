import type { Metadata } from "next";
import { CaraACara } from "@/components/viz/CaraACara";
import { nameMap } from "@/components/viz/indicators";
import { VizSource } from "@/components/viz/VizSource";
import { getProvincial, getTableInfos, T } from "@/lib/viz/data";
import { compactFaceOff } from "@/lib/viz/faceoff";
import geo from "@/data/viz/mapa-provincias.json";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "Cara a cara: compara dos provincias",
  description: "Pon dos provincias frente a frente en población, crecimiento, edad media, envejecimiento, esperanza de vida y paro, con datos oficiales y un enlace para compartir.",
  alternates: { canonical: "/cara-a-cara" },
  openGraph: { title: "Cara a cara: compara dos provincias · DatoVivo", description: "¿La Rioja o Navarra? ¿Soria o Teruel? Seis indicadores oficiales, frente a frente." },
};

export default async function CaraACaraPage() {
  const [d, tables] = await Promise.all([getProvincial(), getTableInfos([T.popProv, T.edad, T.enve, T.esp, T.paro])]);
  const data = compactFaceOff(d, nameMap(d));
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <p className="dv-eyebrow">Cara a cara</p>
      <h1 className="dv-display mt-2 max-w-4xl text-4xl sm:text-6xl">Dos provincias, <span className="dv-grad">frente a frente</span></h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">¿La Rioja o Navarra? ¿Soria o Teruel? Escribe dos provincias y compáralas con el último dato oficial de cada indicador. El enlace guarda la comparación para compartirla.</p>
      <div className="mt-6"><CaraACara data={data} geo={geo} /></div>
      <VizSource tables={tables} fetchedAt={d.fetchedAt} live={d.live} map
        notes={[
          "El marcador es un recurso de DatoVivo: cuenta en cuántos indicadores una provincia está en mejor posición (habitantes no puntúa). No es una estadística oficial ni un juicio sobre la calidad de vida.",
          "Cada indicador usa el último periodo publicado, que puede diferir entre indicadores (anual o trimestral).",
          "Paro: estimación trimestral de la EPA; en provincias pequeñas tiene un error de muestreo apreciable.",
        ]} />
    </div>
  );
}
