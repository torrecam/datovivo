import { fichaMeta, resolve, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { HipotecaView } from "@/components/views/HipotecaView";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "vivienda", "comprar"); }

export default async function ViviendaComprar({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "vivienda/comprar");
  return (
    <>
      <BlockHead id="vivienda" base={base} lead="Alquilar o comprar, frente a lo que ingresa un hogar." />
      <HipotecaView lock={code.slice(0, 2)} />
    </>
  );
}
