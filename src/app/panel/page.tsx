import type { Metadata } from "next";
import Link from "next/link";
import { catalog, findCcaa } from "@/lib/catalog";
import { getPanelData } from "@/lib/data/panel";
import { AutoSelect } from "@/components/AutoSelect";
import { SourceNote } from "@/components/SourceNote";
import { CompareLineChart } from "@/components/charts";
import { DataTable } from "@/components/DataTable";
import { vs } from "@/components/ui";
import { Stat } from "@/components/Stat";
import { ErrorBox } from "@/components/ErrorBox";
import { fmt1, fmt2, fmtInt, fmtSigned } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const metadata: Metadata = { title: "Panel por comunidad autónoma" };

function SeriesLinks({ id }: { id: string }) {
  return (
    <p className="mt-3 flex flex-wrap gap-3 text-sm">
      <Link className="underline text-accent" href={`/alertas?serie=${id}`}>Crear alerta</Link>
      <a className="underline text-accent" href={`/rss/${id}`}>Feed RSS</a>
    </p>
  );
}

export default async function PanelPage({ searchParams }: { searchParams: Promise<{ ccaa?: string }> }) {
  const { ccaa: ccaaParam } = await searchParams;
  const ccaa = findCcaa(ccaaParam);
  let d: Awaited<ReturnType<typeof getPanelData>> | null = null;
  try {
    d = await getPanelData(ccaa.code);
  } catch (e) {
    console.error(e);
  }
  const name = ccaa.name;
  const regionLabel = ccaa.code === "00" ? "España" : name;
  const esSame = d?.ipc.rows.find((r) => r.period === d!.ipc.latest.period)?.spain ?? null;
  const ipcHint = !d || d.isSpain
    ? (d && d.ipc.latest.provisional ? "Dato de avance: el INE puede revisarlo" : undefined)
    : [esSame !== null ? `España (${d.ipc.latest.label}): ${fmt1(esSame)} %` : null,
       d.ipc.latestEs.period !== d.ipc.latest.period ? `avance ${d.ipc.latestEs.label}: ${fmt1(d.ipc.latestEs.value)} %` : null]
        .filter(Boolean).join(" · ");

  return (
    <div>
      <PageHeader href="/panel" compact title="Panel de" highlight={name}
        lead="Paro, IPC y población de tu comunidad frente a España, desde 2015.">
        <AutoSelect name="ccaa" label="Comunidad o ciudad autónoma" value={ccaa.code}>
          {catalog.ccaa.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </AutoSelect>
      </PageHeader>

      {!d ? <ErrorBox /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat icon="💼" label={`Tasa de paro · ${d.paro.latest.label}${d.paro.latest.provisional ? " (provisional)" : ""}`} value={`${fmt2(d.paro.latest.value)} %`}
              delta={d.isSpain ? null : vs(d.paro.latest.value, d.paro.latestEs.value, "España", { unit: "pp", digits: 1 })}
              hint={d.isSpain ? undefined : `España: ${fmt2(d.paro.latestEs.value)} %`} />
            <Stat icon="🛒" label={`IPC anual · ${d.ipc.latest.label}${d.ipc.latest.provisional ? " (avance)" : ""}`} value={`${fmt1(d.ipc.latest.value)} %`}
              hint={ipcHint} />
            <Stat icon="👥" label={`Población · ${d.poblacion.latest.label}${d.poblacion.latest.provisional ? " (provisional)" : ""}`} value={fmtInt(d.poblacion.latest.value)}
              hint={`${fmtSigned(((d.poblacion.latest.value / d.poblacion.first.value) - 1) * 100)} % desde ${d.poblacion.first.label}`} />
          </div>

          <section className="card mt-6 p-5" aria-labelledby="paro">
            <h2 id="paro" className="text-lg font-semibold">Tasa de paro (EPA, %)</h2>
            <CompareLineChart data={d.paro.rows} xKey="label" unit="%" decimals={2}
              series={[{ key: "region", name: regionLabel, color: "var(--series-a)" }, ...(d.isSpain ? [] : [{ key: "spain", name: "España", color: "var(--series-b)", dashed: true }])]}
              ariaLabel={`Tasa de paro trimestral de ${regionLabel} frente a España desde 2015. Último dato ${fmt2(d.paro.latest.value)} %.`} />
            <DataTable caption="Tasa de paro" columns={["Trimestre", regionLabel, "España"]}
              rows={d.paro.rows.map((r) => [r.label, r.region !== null ? fmt2(r.region) : "—", r.spain !== null ? fmt2(r.spain) : "—"])} />
            <SeriesLinks id={`paro-${ccaa.code}`} />
          </section>

          <section className="card mt-6 p-5" aria-labelledby="ipc">
            <h2 id="ipc" className="text-lg font-semibold">IPC, variación anual (%)</h2>
            <p className="text-sm text-muted">Máximo desde 2015 en {regionLabel}: {fmt1(d.ipc.max.value)} % ({d.ipc.max.label}).</p>
            <CompareLineChart data={d.ipc.rows} xKey="label" unit="%" zeroLine
              series={[{ key: "region", name: regionLabel, color: "var(--series-a)" }, ...(d.isSpain ? [] : [{ key: "spain", name: "España", color: "var(--series-b)", dashed: true }])]}
              ariaLabel={`Variación anual del IPC de ${regionLabel} frente a España desde 2015. Último dato ${fmt1(d.ipc.latest.value)} %.`} />
            <DataTable caption="IPC anual" columns={["Mes", regionLabel, "España"]}
              rows={d.ipc.rows.map((r) => [r.label, r.region !== null ? fmt1(r.region) : "—", r.spain !== null ? fmt1(r.spain) : "—"])} />
            <SeriesLinks id={`ipc-${ccaa.code}`} />
          </section>

          <section className="card mt-6 p-5" aria-labelledby="pob">
            <h2 id="pob" className="text-lg font-semibold">Población residente (índice, base 100 = {d.poblacion.first.label})</h2>
            <CompareLineChart data={d.poblacion.rows} xKey="label"
              series={[{ key: "region", name: regionLabel, color: "var(--series-a)" }, ...(d.isSpain ? [] : [{ key: "spain", name: "España", color: "var(--series-b)", dashed: true }])]}
              ariaLabel={`Evolución de la población de ${regionLabel} frente a España en índice base 100. Último dato ${fmtInt(d.poblacion.latest.value)} habitantes.`} />
            <DataTable caption="Población" columns={["Fecha", `${regionLabel} (personas)`]}
              rows={d.poblacion.abs.map((p) => [p.label, fmtInt(p.value)])} />
            <SeriesLinks id={`poblacion-${ccaa.code}`} />
          </section>

          <SourceNote tables={[d.paro.table, d.ipc.table, d.poblacion.table]}
            extra="Los datos más recientes pueden ser provisionales o avances y el INE puede revisarlos. Los cambios de base del IPC se enlazan con las tasas publicadas por el INE." />
        </>
      )}
      <NextSteps from="/panel" />
    </div>
  );
}
