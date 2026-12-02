import type { Metadata } from "next";
import { EuropaView } from "@/components/views/EuropaView";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { COMPARAR } from "@/lib/site";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "Tu región en Europa: comparada con las regiones de la UE",
  description: "Tu comunidad autónoma entre las regiones NUTS 2 de la UE en PIB por habitante, paro, edad mediana, esperanza de vida y estudios superiores.",
  alternates: { canonical: "/comparar/europa" },
};
export default function Page() {
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/comparar/europa" title="Tu región" highlight="en Europa" lead="Tu comunidad entre las regiones de la UE, y a cuál se parece más." />
      <HubTabs items={COMPARAR} current="/comparar/europa" label="Comparar" />
      <EuropaView />
    </div>
  );
}
