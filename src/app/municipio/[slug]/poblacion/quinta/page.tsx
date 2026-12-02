import { fichaMeta, resolve, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { TuVidaView } from "@/components/views/TuVidaView";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "poblacion", "quinta"); }

export default async function PoblacionQuinta({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "poblacion/quinta");
  return (
    <>
      <BlockHead id="poblacion" base={base} lead="Cuántos son y cuántos años tienen." />
      <TuVidaView lock={code.slice(0, 2)} />
    </>
  );
}
