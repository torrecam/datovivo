import { fichaMeta, loadFicha, resolve, type SlugParams, n0, n1 } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { Kpi } from "@/components/ui";
import { RelojView, RelojFuentes } from "@/components/v10/RelojView";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "poblacion"); }

export default async function Poblacion({ params }: Props) {
  const { slug } = await params;
  const { base, code } = resolve(slug, "poblacion");
  const { R, pop, provName, k } = await loadFicha(code);
  return (
    <>
      <BlockHead id="poblacion" base={base} lead="Cuántos son y cuántos años tienen." />
      <div className="mb-5"><RelojView p={code.slice(0, 2)} hero sources={false} /></div>
          <div className="dv-stagger grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Kpi size="md" icon="👥" label={`Habitantes (${R.pobYear})`} value={pop ? n0.format(pop) : "—"} />
            <Kpi size="md" icon="👵" label={`65 o más en ${provName}`} value={k?.pct65 != null ? n1.format(k.pct65) : "—"} unit="%" />
            <Kpi size="md" icon="🧓" label={`80 o más en ${provName}`} value={k ? n0.format(k.pop80) : "—"} unit="personas" />
          </div>
      <RelojFuentes />
    </>
  );
}
