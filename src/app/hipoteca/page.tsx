import type { Metadata } from "next";
import { Hipoteca } from "@/components/cruces/Hipoteca";
import { CrossSource } from "@/components/cruces/CrossSource";
import { getEuribor, getTasado, getVivienda, lastOf } from "@/lib/cruces/data";
import { getLifeBase, getTableInfos, T } from "@/lib/viz/data";
import { monthLabel } from "@/lib/cruces/format";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const revalidate = 86400;
export const metadata: Metadata = {
  title: "Hipoteca contra alquiler en tu provincia",
  description: "La cuota de una hipoteca nueva frente al alquiler de una vivienda igual en tu provincia desde 2011, con el Euríbor, el IPC y el valor tasado. Supuestos editables.",
  alternates: { canonical: "/hipoteca" },
  openGraph: { title: "Hipoteca contra alquiler · DatoVivo", description: "¿Sale más barato pagar una hipoteca o un alquiler en tu provincia? Con datos oficiales y tus supuestos." },
};

export default async function HipotecaPage() {
  const [eur, tas, life, tables] = await Promise.all([getEuribor(), getTasado(), getLifeBase(), getTableInfos([T.ipc, T.ipcAlq])]);
  const viv = getVivienda();
  const e = lastOf(eur.m); const lastIpc = Object.keys(life.ipcAlq).sort().pop()!;
  const tasado = Object.fromEntries(Object.entries(tas.prov).map(([p, x]) => [p, x.q]));
  const qs = Object.keys(tasado["26"] ?? {}).sort((a, b) => { const [ya, qa] = a.split("-").map(Number); const [yb, qb] = b.split("-").map(Number); return ya - yb || qa - qb; });
  const ql = qs[qs.length - 1]?.split("-");
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/hipoteca" title="Hipoteca contra" highlight="alquiler"
        lead="¿Qué sale más barato al mes: la cuota de una hipoteca nueva o el alquiler de una vivienda igual? Lo calculamos para tu provincia desde 2011 con el Euríbor, el valor tasado y el IPC. Cambia los supuestos y comparte el enlace." />
      <Hipoteca data={{ prov: viv.prov, tasado, euribor: eur.m, ipc: life.ipc, ipcAlq: life.ipcAlq, rentYear: viv.rentYear, lastEuribor: { k: e.k, v: e.v }, lastIpc }} />
      <NextSteps from="/hipoteca" />
      <CrossSource
        sources={[
          { key: "euribor", period: `enero de 1999 a ${monthLabel(e.k)}`, fetchedAt: eur.fetchedAt, live: eur.live },
          { key: "tasado", period: `2011 a ${ql ? `${ql[1]}T ${ql[0]}` : "último trimestre"}`, fetchedAt: tas.fetchedAt, live: tas.live },
          { key: "serpavi", period: `2011–${viv.rentYear}; mediana provincial aproximada ponderando los municipios por nº de viviendas`, fetchedAt: viv.fetchedAt, live: false },
          { key: "ine", name: "Índice de Precios de Consumo (IPC): índice general y subclase «alquiler de vivienda»", url: "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736176802&menu=ultiDatos&idp=1254735976607", period: `hasta ${monthLabel(lastIpc)}`, fetchedAt: life.fetchedAt, live: life.live },
        ]}
        ineTables={tables}
        notes={[
          "Cuota: préstamo francés de una hipoteca nueva firmada cada año, con el Euríbor medio de ese año más el diferencial, sobre el precio estimado menos la entrada. Es la cuota inicial; en una hipoteca variable cambia en cada revisión.",
          "Precio estimado = valor tasado medio de vivienda libre en la provincia (€/m², media de los trimestres del año) × la superficie elegida. No es una tasación ni el precio de una vivienda concreta.",
          "Alquiler = mediana provincial de SERPAVI por m² (vivienda colectiva) × la superficie elegida. Después del último año de SERPAVI se actualiza con el IPC de «alquiler de vivienda», que mide alquileres en vigor y no solo los nuevos contratos, así que puede quedarse corto.",
          "La comparación es solo mensual: no incluye la entrada, los impuestos y gastos de compra, el IBI, la comunidad, los seguros ni el coste de oportunidad del ahorro. Se muestran aparte la entrada, los gastos y los intereses totales.",
          "Madrid, Murcia, Navarra y Asturias usan el valor tasado de la comunidad. Ceuta y Melilla no tienen valor tasado publicado y no aparecen.",
        ]} />
    </div>
  );
}
