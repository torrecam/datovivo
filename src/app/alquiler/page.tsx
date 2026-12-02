import type { Metadata } from "next";
import { catalog, findMunicipio, provinciaNames } from "@/lib/catalog";
import { getRentData } from "@/lib/data/alquiler";
import { AutoSelect } from "@/components/AutoSelect";
import { SourceNote } from "@/components/SourceNote";
import { CompareLineChart } from "@/components/charts";
import { DataTable } from "@/components/DataTable";
import { Stat } from "@/components/Stat";
import { ErrorBox } from "@/components/ErrorBox";
import { fmt1, fmt2, fmtEur, fmtSigned } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const metadata: Metadata = { title: "Termómetro del alquiler municipal" };

function groupedMunicipios() {
  const byProv = new Map<string, typeof catalog.municipios>();
  for (const m of catalog.municipios) byProv.set(m.prov, [...(byProv.get(m.prov) ?? []), m]);
  return [...byProv.entries()]
    .map(([prov, list]) => ({ prov, name: provinciaNames[prov] ?? prov, list }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

const TONE = { baja: "ok", moderada: "accent", alta: "warn", "muy alta": "danger" } as const;

export default async function AlquilerPage({ searchParams }: { searchParams: Promise<{ muni?: string }> }) {
  const { muni: muniParam } = await searchParams;
  const muni = findMunicipio(muniParam);
  let data: Awaited<ReturnType<typeof getRentData>> | null = null;
  try {
    data = await getRentData(muni.code);
  } catch (e) {
    console.error(e);
  }

  return (
    <div>
      <PageHeader href="/alquiler" compact title="Termómetro del" highlight="alquiler"
        lead="¿Sube el alquiler más deprisa que lo que ganan los vecinos? Cruzamos el índice de precios de vivienda en alquiler, la renta neta media por persona y el porcentaje de viviendas turísticas de cada municipio de más de 10.000 habitantes.">
        <AutoSelect name="muni" label="Municipio" value={muni.code}>
          {groupedMunicipios().map((g) => (
            <optgroup key={g.prov} label={g.name}>
              {g.list.map((m) => <option key={m.code} value={m.code}>{m.name}</option>)}
            </optgroup>
          ))}
        </AutoSelect>
      </PageHeader>

      {!data ? <ErrorBox /> : (
        <>
          <h2 className="mb-3 text-xl font-semibold">{data.muni.name} <span className="text-muted font-normal">({data.muni.provName})</span></h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.window ? (
              <>
                <Stat label={`Renta por persona ${data.window.from}–${data.window.to}`} value={`${fmtSigned(data.window.renta)} %`}
                  hint={`${fmtEur(data.rows.find((r) => r.year === data.window!.to)?.renta ?? 0)} en ${data.window.to}`} />
                <Stat label={`Alquiler ${data.window.from}–${data.window.to}`} value={`${fmtSigned(data.window.alquiler)} %`}
                  hint="Índice de precios de vivienda en alquiler" />
              </>
            ) : null}
            <Stat label="Viviendas turísticas" value={data.vteLatest ? `${fmt2(data.vteLatest.value)} %` : "—"}
              hint={data.vteLatest ? `del total de viviendas · ${data.vteLatest.label}` : "Sin dato"} />
            {data.tension ? (
              <Stat label="Indicador de tensión (0–100)" value={`${data.tension.score} · ${data.tension.level}`}
                tone={TONE[data.tension.level]}
                hint={`Brecha alquiler − renta: ${fmtSigned(data.tension.gap)} p.p.`} />
            ) : null}
          </div>

          {data.window ? (
            <p className="mt-4 max-w-3xl">
              Entre {data.window.from} y {data.window.to}, la renta media por persona en {data.muni.name} {data.window.renta >= 0 ? "subió" : "bajó"} un{" "}
              <strong>{fmt1(Math.abs(data.window.renta))} %</strong> y el alquiler {data.window.alquiler >= 0 ? "subió" : "bajó"} un{" "}
              <strong>{fmt1(Math.abs(data.window.alquiler))} %</strong>.{" "}
              {data.window.alquiler > data.window.renta
                ? "El alquiler crece más deprisa que la renta: la vivienda pesa cada vez más en el bolsillo."
                : "La renta crece más deprisa que el alquiler: el esfuerzo relativo para alquilar se ha moderado."}
            </p>
          ) : null}

          <section className="card mt-6 p-5" aria-labelledby="evo">
            <h3 id="evo" className="font-semibold">Renta frente a alquiler (base 100 = {data.rows.find((r) => r.rentaIdx === 100)?.year ?? "primer año común"})</h3>
            <CompareLineChart
              data={data.rows.map((r) => ({ year: String(r.year), renta: r.rentaIdx, alquiler: r.alquilerIdx }))}
              xKey="year"
              series={[
                { key: "renta", name: "Renta neta media por persona", color: "var(--series-a)" },
                { key: "alquiler", name: "Precio del alquiler", color: "var(--series-b)", dashed: true },
              ]}
              ariaLabel={`Evolución de la renta y del alquiler en ${data.muni.name}, en índice base 100`}
            />
            <DataTable
              caption={`Renta y alquiler en ${data.muni.name}`}
              columns={["Año", "Renta neta media por persona (€)", "Índice de alquiler", "Renta (base 100)", "Alquiler (base 100)"]}
              rows={data.rows.map((r) => [r.year, r.renta ? fmtEur(r.renta) : "—", r.alquiler ? fmt1(r.alquiler) : "—", r.rentaIdx ? fmt1(r.rentaIdx) : "—", r.alquilerIdx ? fmt1(r.alquilerIdx) : "—"])}
            />
          </section>

          {data.vte.length ? (
            <section className="card mt-6 p-5" aria-labelledby="vut">
              <h3 id="vut" className="font-semibold">Viviendas turísticas sobre el total de viviendas (%)</h3>
              <CompareLineChart
                data={data.vte.map((p) => ({ label: p.label, vut: p.value }))}
                xKey="label" decimals={2} unit="%"
                series={[{ key: "vut", name: "% viviendas turísticas", color: "var(--series-a)" }]}
                ariaLabel={`Porcentaje de viviendas turísticas en ${data.muni.name}`} height={240}
              />
            </section>
          ) : null}

          <SourceNote
            tables={data.tables}
            extra="Indicador de tensión: elaboración propia. Combina la diferencia entre el crecimiento del alquiler y de la renta en los dos últimos años comunes (hasta 70 puntos) y el porcentaje de viviendas turísticas (hasta 30 puntos). Es orientativo y no es una estadística oficial. El índice de alquiler y la estadística de viviendas turísticas son estadísticas experimentales del INE."
          />
        </>
      )}
      <NextSteps from="/alquiler" />
    </div>
  );
}
