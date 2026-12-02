import Link from "next/link";
import { fichaMeta, resolve, loadFicha, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { MigView } from "@/components/v9/MigView";

export const revalidate = 86400;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "poblacion", "flujos"); }

export default async function PoblacionFlujos({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "poblacion/flujos");
  const { prov, provName } = await loadFicha(code);
  return (
    <>
      <BlockHead id="poblacion" base={base} lead={`${provName}: de dónde llega la gente y a dónde se va.`} />
      <MigView p={prov} />
      <p className="mt-3 text-sm font-semibold"><Link href={`/explorar/carrera?p=${prov}`} className="text-accent">La carrera de los municipios de {provName} →</Link></p>
    </>
  );
}
