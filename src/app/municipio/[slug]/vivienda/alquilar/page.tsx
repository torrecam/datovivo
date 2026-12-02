import { fichaMeta, resolve, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { CuantoCuestaView } from "@/components/views/CuantoCuestaView";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "vivienda", "alquilar"); }

export default async function ViviendaAlquilar({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "vivienda/alquilar");
  return (
    <>
      <BlockHead id="vivienda" base={base} lead="Alquilar o comprar, frente a lo que ingresa un hogar." />
      <CuantoCuestaView lock={code} />
    </>
  );
}
