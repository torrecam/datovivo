import type { Metadata } from "next";
import { MapaView } from "@/components/views/MapaView";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { EXPLORAR } from "@/lib/site";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "España se mueve: mapa provincial",
  description: "Mapa animado de las 52 provincias: población desde 1971, edad media, envejecimiento, esperanza de vida y paro.",
  alternates: { canonical: "/explorar/mapa" },
};
export default function Page() {
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/mapa" title="España se mueve:" highlight="medio siglo, provincia a provincia" lead="Elige un indicador y pulsa ▶ Reproducir." />
      <HubTabs items={EXPLORAR} current="/explorar/mapa" label="Explorar España" />
      <MapaView />
    </div>
  );
}
