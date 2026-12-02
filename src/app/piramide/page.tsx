import type { Metadata } from "next";
import { Pyramid } from "@/components/viz/Pyramid";
import { VizSource } from "@/components/viz/VizSource";
import { getPyramid, getTableInfos, T } from "@/lib/viz/data";
import { NOTE_85, NOTE_GEN, NOTE_PROJ } from "@/lib/viz/notes";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "La pirámide del tiempo: España de 1971 a 2076",
  description: "Pirámide de población de España animada año a año, del dato observado a la proyección del INE, con tu generación marcada.",
};

export default async function PiramidePage() {
  const [d, tables] = await Promise.all([getPyramid(), getTableInfos([T.pyrObs, T.pyrProj])]);
  const last = d.years[d.years.length - 1];
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/piramide" title={`La pirámide del tiempo, ${d.years[0]} → ${last}:`} highlight="un país que se da la vuelta"
        lead={<>Cada barra es una edad, de 0 a 100 años. Pulsa <b className="text-text">Reproducir</b> y mira cómo los baby boomers suben por la pirámide mientras la base se estrecha. Desde {d.obsLast + 1} es proyección del INE.</>} />
      <section className="card p-4 sm:p-6"><Pyramid data={d} variant="full" /></section>
      <NextSteps from="/piramide" />
      <VizSource tables={tables} fetchedAt={d.fetchedAt} live={d.live}
        notes={[NOTE_PROJ(d.obsLast, d.projTotalAtObs, d.obsTotalLast), ...(d.spread85Until ? [NOTE_85] : []), NOTE_GEN, "Las personas de 100 años o más se dibujan en la última barra («100+»)."]} />
    </div>
  );
}
