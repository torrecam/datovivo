import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { MigView } from "@/components/v9/MigView";
import { ProvSelect, provParam } from "@/components/v9/ProvSelect";
import { EXPLORAR } from "@/lib/site";
import { provinciaNames } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "De dónde viene la gente: migraciones entre provincias",
  description: "Diagrama de flujos con los cambios de residencia entre provincias (INE, EMCR): de dónde llegan y a dónde se van, y el saldo de las 52 provincias.",
  alternates: { canonical: "/explorar/migraciones" },
};
export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const p = provParam((await searchParams).p, "26");
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/migraciones" title="De dónde viene" highlight="la gente" lead={`${provinciaNames[p]}: quién llega y quién se va.`} />
      <HubTabs items={EXPLORAR} current="/explorar/migraciones" label="Explorar España" />
      <ProvSelect value={p} all={null} label="Provincia" />
      <MigView p={p} />
    </div>
  );
}
