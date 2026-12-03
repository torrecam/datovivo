import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { ProvSelect, provParam } from "@/components/v9/ProvSelect";
import { EmpleoView } from "@/components/v10/EmpleoView";
import { EXPLORAR } from "@/lib/site";
import { provinciaNames } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "El río del empleo: ocupados por sector desde 2008",
  description: "Stream graph animado de la EPA (INE): agricultura, industria, construcción y servicios trimestre a trimestre, en España o en cada provincia.",
  alternates: { canonical: "/explorar/empleo" },
};
export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const p = provParam((await searchParams).p);
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/empleo" title="El río" highlight="del empleo" lead={`${p ? provinciaNames[p] : "España"}: a qué se dedica la gente, desde 2008.`} />
      <HubTabs items={EXPLORAR} current="/explorar/empleo" label="Explorar España" />
      <ProvSelect value={p} all="España" />
      <EmpleoView p={p || "00"} hero />
    </div>
  );
}
