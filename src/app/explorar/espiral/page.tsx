import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { HubTabs } from "@/components/HubTabs";
import { CrossSource } from "@/components/cruces/CrossSource";
import { Spiral } from "@/components/v9/Spiral";
import { EXPLORAR } from "@/lib/site";
import { getIpc } from "@/lib/cruces/v9-data";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "La espiral de los precios: inflación en España mes a mes desde 1962",
  description: "Espiral animada de la tasa anual del IPC (INE) de 1962 a hoy: cada vuelta es un año.",
  alternates: { canonical: "/explorar/espiral" },
};
export default async function Page() {
  const I = await getIpc();
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/explorar/espiral" title="La espiral de" highlight="los precios" lead="Cada vuelta, un año. Cuanto más lejos del centro, más suben los precios." />
      <HubTabs items={EXPLORAR} current="/explorar/espiral" label="Explorar España" />
      <section className="card dv-topline p-4 sm:p-5" style={{ "--c": "#f97316" } as React.CSSProperties}><Spiral s={I.s} /></section>
      <CrossSource sources={[{ key: "ine", name: "Índice de Precios de Consumo: índice general nacional, variación anual (serie IPC290750, base 2025)", url: "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736176802&menu=ultiDatos&idp=1254735976607", period: `${I.s[0][0]} a ${I.s.at(-1)![0]}`, fetchedAt: I.fetchedAt, live: I.live }]}
        notes={["Tasa de variación anual del IPC general publicada por el INE para cada mes (serie enlazada entre bases). Consultada con revalidación diaria; copia de respaldo con npm run v9:data."]} />
    </div>
  );
}
