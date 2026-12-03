import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { ProvSelect, provParam } from "@/components/v9/ProvSelect";
import { RelojView } from "@/components/v10/RelojView";
import { EXPLORAR } from "@/lib/site";
import { provinciaNames } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "El reloj de la población: nacimientos y defunciones en tiempo real",
  description: "Cada cuánto nace un bebé y muere una persona en España o en tu provincia, al ritmo de las estimaciones mensuales del INE.",
  alternates: { canonical: "/explorar/reloj" },
};
export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const p = provParam((await searchParams).p);
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/reloj" title="El reloj" highlight="de la población" lead={`${p ? provinciaNames[p] : "España"}, ahora mismo.`} />
      <HubTabs items={EXPLORAR} current="/explorar/reloj" label="Explorar España" />
      <ProvSelect value={p} all="España" />
      <RelojView p={p || "00"} hero />
    </div>
  );
}
