import { fichaMeta, resolve, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { InflacionView } from "@/components/views/InflacionView";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "precios", "inflacion"); }

export default async function PreciosInflacion({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "precios/inflacion");
  return (
    <>
      <BlockHead id="precios" base={base} lead="Lo que cuesta el día a día aquí." />
      <InflacionView prov={code.slice(0, 2)} />
    </>
  );
}
