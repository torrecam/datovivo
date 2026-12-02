import { Pyramid } from "@/components/viz/Pyramid";
import { VizSource } from "@/components/viz/VizSource";
import { getPyramid, getTableInfos, T } from "@/lib/viz/data";
import { NOTE_85, NOTE_GEN, NOTE_PROJ } from "@/lib/viz/notes";


export async function PiramideView() {
  const [d, tables] = await Promise.all([getPyramid(), getTableInfos([T.pyrObs, T.pyrProj])]);
  return (
    <div>
      <section className="card p-4 sm:p-6"><Pyramid data={d} variant="full" /></section>
      <VizSource tables={tables} fetchedAt={d.fetchedAt} live={d.live}
        notes={[NOTE_PROJ(d.obsLast, d.projTotalAtObs, d.obsTotalLast), ...(d.spread85Until ? [NOTE_85] : []), NOTE_GEN, "Las personas de 100 años o más se dibujan en la última barra («100+»)."]} />
    </div>
  );
}
