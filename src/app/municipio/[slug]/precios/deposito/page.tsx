import { fichaMeta, resolve, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { DepositoView } from "@/components/views/DepositoView";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "precios", "deposito"); }

export default async function PreciosDeposito({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "precios/deposito");
  return (
    <>
      <BlockHead id="precios" base={base} lead="Lo que cuesta el día a día aquí." />
      <DepositoView lock={code} />
    </>
  );
}
