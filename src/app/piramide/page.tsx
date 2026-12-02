import type { Metadata } from "next";
import { Pyramid } from "@/components/viz/Pyramid";
import { VizSource } from "@/components/viz/VizSource";
import { getPyramid, getTableInfos, T } from "@/lib/viz/data";
import { NOTE_85, NOTE_GEN, NOTE_PROJ } from "@/lib/viz/notes";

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
      <p className="dv-eyebrow">La pirámide del tiempo</p>
      <h1 className="dv-display mt-2 max-w-4xl text-4xl sm:text-6xl">
        {d.years[0]} → {last}: <span className="dv-grad">un país que se da la vuelta</span>
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Cada barra es una edad, de 0 a 100 años. Pulsa reproducir y mira cómo los baby boomers suben por la pirámide mientras la base se estrecha. Desde {d.obsLast + 1} es proyección del INE.
      </p>
      <section className="card mt-6 p-4 sm:p-6"><Pyramid data={d} variant="full" /></section>
      <VizSource tables={tables} fetchedAt={d.fetchedAt} live={d.live}
        notes={[NOTE_PROJ(d.obsLast, d.projTotalAtObs, d.obsTotalLast), ...(d.spread85Until ? [NOTE_85] : []), NOTE_GEN, "Las personas de 100 años o más se dibujan en la última barra («100+»)."]} />
    </div>
  );
}
