import type { Metadata } from "next";
import { catalog, findProvincia } from "@/lib/catalog";
import { getInflationData } from "@/lib/data/inflacion";
import { AutoSelect } from "@/components/AutoSelect";
import { InflationCalculator } from "@/components/InflationCalculator";
import { SourceNote } from "@/components/SourceNote";
import { DataTable } from "@/components/DataTable";
import { fmt1 } from "@/lib/format";
import { ErrorBox } from "@/components/ErrorBox";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const metadata: Metadata = { title: "Mi inflación personal" };

export default async function InflacionPage({ searchParams }: { searchParams: Promise<{ prov?: string }> }) {
  const { prov: provParam } = await searchParams;
  const prov = findProvincia(provParam);
  let data: Awaited<ReturnType<typeof getInflationData>> | null = null;
  try {
    data = await getInflationData(prov.code);
  } catch (e) {
    console.error(e);
  }
  const provs = [...catalog.provincias].sort((a, b) => (a.code === "00" ? -1 : b.code === "00" ? 1 : a.name.localeCompare(b.name, "es")));

  return (
    <div>
      <PageHeader href="/inflacion" compact title="Mi inflación" highlight="personal"
        lead="El IPC mide cuánto suben los precios para el hogar medio. Pero si gastas más en transporte, en vivienda o en restaurantes, tu inflación es otra. Ajusta tu cesta y la recalculamos con la variación anual de cada grupo en tu provincia.">
        <AutoSelect name="prov" label="Provincia" value={prov.code}>
          {provs.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
        </AutoSelect>
      </PageHeader>

      {data ? (
        <>
          <InflationCalculator
            groups={data.groups}
            published={data.published}
            nationalPublished={data.prov.code === "00" ? null : data.nationalPublished}
            provName={data.prov.name}
            periodLabel={data.periodLabel}
          />
          <DataTable
            caption={`Variación anual y ponderación por grupo ECOICOP en ${data.prov.name}, ${data.periodLabel}`}
            columns={["Grupo", "Variación anual (%)", `Ponderación oficial ${data.weightYear ?? ""} (‰)`]}
            rows={data.groups.map((g) => [g.name, fmt1(g.rate), fmt1(g.officialWeight)])}
          />
          <SourceNote
            tables={data.tables}
            extra="Cálculo propio: media ponderada de las tasas de variación anual de los 13 grupos ECOICOP v2 con tus pesos. Es una aproximación: el IPC oficial agrega índices encadenados, por lo que con los pesos oficiales puede diferir en alguna décima del dato publicado."
          />
        </>
      ) : (
        <ErrorBox />
      )}
      <NextSteps from="/inflacion" />
    </div>
  );
}
