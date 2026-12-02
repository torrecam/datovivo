import type { Metadata } from "next";
import { CalorView } from "@/components/views/CalorView";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { EXPLORAR } from "@/lib/site";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "Más calor, más mayores: días de 35 °C y población envejecida por provincia",
  description: "Cuántos días de 35 °C o más hay al año en cada capital desde 1961 (ERA5, Copernicus) frente al peso de la población mayor (INE).",
  alternates: { canonical: "/explorar/calor" },
};
export default function Page() {
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/calor" title="Más calor," highlight="más mayores" lead="Los días de 35 °C se han multiplicado desde 1961. ¿Dónde coincide con más mayores?" />
      <HubTabs items={EXPLORAR} current="/explorar/calor" label="Explorar España" />
      <CalorView />
    </div>
  );
}
