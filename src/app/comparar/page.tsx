import type { Metadata } from "next";
import { CaraACaraView } from "@/components/views/CaraACaraView";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { COMPARAR } from "@/lib/site";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "Comparar: dos provincias cara a cara, tu municipio gemelo y tu región en Europa",
  description: "Pon dos provincias frente a frente en seis indicadores oficiales, encuentra el municipio que más se parece al tuyo o compara tu región con la UE.",
  alternates: { canonical: "/comparar" },
};
export default function Page() {
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/comparar" title="Comparar:" highlight="cara a cara" lead="¿La Rioja o Navarra? ¿Soria o Teruel? Seis indicadores oficiales." />
      <HubTabs items={COMPARAR} current="/comparar" label="Comparar" />
      <CaraACaraView />
    </div>
  );
}
