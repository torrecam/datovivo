import type { Metadata } from "next";
import { PiramideView } from "@/components/views/PiramideView";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { EXPLORAR } from "@/lib/site";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "La pirámide del tiempo: España de 1971 a 2076",
  description: "Pirámide de población de España animada año a año, del dato observado a la proyección del INE, con tu generación marcada.",
  alternates: { canonical: "/explorar/piramide" },
};
export default function Page() {
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/piramide" title="La pirámide del tiempo:" highlight="un país que se da la vuelta" lead="Pulsa ▶ Reproducir y mira subir a los baby boomers." />
      <HubTabs items={EXPLORAR} current="/explorar/piramide" label="Explorar España" />
      <PiramideView />
    </div>
  );
}
