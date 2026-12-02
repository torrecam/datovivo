import { fichaMeta, resolve, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { PiramideView } from "@/components/views/PiramideView";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "poblacion", "piramide"); }

export default async function PoblacionPiramide({ params }: Props) {
  const { slug } = await params;
  const { base } = resolve(slug, "poblacion/piramide");
  return (
    <>
      <BlockHead id="poblacion" base={base} lead="España de 1971 a 2076: la pirámide nacional del INE." />
      <PiramideView />
    </>
  );
}
