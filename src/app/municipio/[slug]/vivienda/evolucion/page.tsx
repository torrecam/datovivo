import { fichaMeta, resolve, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { AlquilerView } from "@/components/views/AlquilerView";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "vivienda", "evolucion"); }

export default async function ViviendaEvolucion({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "vivienda/evolucion");
  return (
    <>
      <BlockHead id="vivienda" base={base} lead="Alquilar o comprar, frente a lo que ingresa un hogar." />
      <AlquilerView code={code} part="evolucion" />
    </>
  );
}
