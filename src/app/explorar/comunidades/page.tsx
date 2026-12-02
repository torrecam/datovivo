import type { Metadata } from "next";
import { findCcaa } from "@/lib/catalog";
import { PanelView } from "@/components/views/PanelView";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { EXPLORAR } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tu comunidad: paro, IPC y población frente a España",
  description: "Tasa de paro (EPA), IPC y población de cada comunidad y ciudad autónoma frente a España desde 2015.",
  alternates: { canonical: "/explorar/comunidades" },
};
export default async function Page({ searchParams }: { searchParams: Promise<{ ccaa?: string }> }) {
  const raw = (await searchParams).ccaa; const ccaa = typeof raw === "string" && /^\d{2}$/.test(raw) ? raw : undefined;
  const c = findCcaa(ccaa);
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/comunidades" compact title="Panel de" highlight={c.name} lead="Paro, IPC y población frente a España, desde 2015." />
      <HubTabs items={EXPLORAR} current="/explorar/comunidades" label="Explorar España" />
      <PanelView ccaa={c.code} />
    </div>
  );
}
