import { catalog } from "@/lib/catalog";
import { getRentData } from "@/lib/data/alquiler";
import { SourceNote } from "@/components/SourceNote";
import { CompareLineChart } from "@/components/charts-lazy";
import { DataTable } from "@/components/DataTable";
import { Stat } from "@/components/Stat";
import { ErrorBox } from "@/components/ErrorBox";
import { fmt1, fmt2, fmtEur, fmtSigned } from "@/lib/format";

const TONE = { baja: "ok", moderada: "accent", alta: "warn", "muy alta": "danger" } as const;
export const ALQUILER_MUNIS = catalog.municipios.length;

/** Termómetro del alquiler (INE, estadísticas experimentales), en dos pestañas de la ficha:
 *  «evolucion» (renta frente a alquiler) y «tension» (indicador de tensión y viviendas turísticas). */
export async function AlquilerView({ code, part }: { code: string; part: "evolucion" | "tension" }) {
  const muni = catalog.municipios.find((m) => m.code === code);
  if (!muni) return <p className="card p-5 text-muted">El índice de alquiler y la estadística de viviendas turísticas del INE cubren {ALQUILER_MUNIS} municipios grandes; este no está entre ellos.</p>;
  let data: Awaited<ReturnType<typeof getRentData>> | null = null;
  try { data = await getRentData(muni.code); } catch (e) { console.error(e); }
  if (!data) return <ErrorBox />;
  const name = data.muni.name;
  return (
    <div>
      {part === "evolucion" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.window ? (
              <>
                <Stat icon="💶" label={`Renta por persona ${data.window.from}–${data.window.to}`} value={`${fmtSigned(data.window.renta)} %`}
                  hint={`${fmtEur(data.rows.find((r) => r.year === data.window!.to)?.renta ?? 0)} en ${data.window.to}`} />
                <Stat icon="🏠" label={`Alquiler ${data.window.from}–${data.window.to}`} value={`${fmtSigned(data.window.alquiler)} %`}
                  tone={data.window.alquiler > data.window.renta ? "warn" : "ok"} hint={data.window.alquiler > data.window.renta ? "sube más deprisa que la renta" : "sube menos que la renta"} />
              </>
            ) : null}
          </div>
          <section className="card mt-4 p-5" aria-labelledby="evo">
            <h3 id="evo" className="font-semibold">Renta frente a alquiler (base 100 = {data.rows.find((r) => r.rentaIdx === 100)?.year ?? "primer año común"})</h3>
            <CompareLineChart
              data={data.rows.map((r) => ({ year: String(r.year), renta: r.rentaIdx, alquiler: r.alquilerIdx }))}
              xKey="year"
              series={[
                { key: "renta", name: "Renta neta media por persona", color: "var(--series-a)" },
                { key: "alquiler", name: "Precio del alquiler", color: "var(--series-b)", dashed: true },
              ]}
              ariaLabel={`Evolución de la renta y del alquiler en ${name}, en índice base 100`} />
            <DataTable caption={`Renta y alquiler en ${name}`}
              columns={["Año", "Renta neta media por persona (€)", "Índice de alquiler", "Renta (base 100)", "Alquiler (base 100)"]}
              rows={data.rows.map((r) => [r.year, r.renta ? fmtEur(r.renta) : "—", r.alquiler ? fmt1(r.alquiler) : "—", r.rentaIdx ? fmt1(r.rentaIdx) : "—", r.alquilerIdx ? fmt1(r.alquilerIdx) : "—"])} />
          </section>
        </>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.tension ? (
              <Stat icon="🌡️" label="Indicador de tensión (0–100)" value={`${data.tension.score} · ${data.tension.level}`} tone={TONE[data.tension.level]}
                hint={`Brecha alquiler − renta: ${fmtSigned(data.tension.gap)} p.p.`} />
            ) : <Stat icon="🌡️" label="Indicador de tensión" value="—" hint="Sin datos suficientes" />}
            <Stat icon="🧳" label="Viviendas turísticas" value={data.vteLatest ? `${fmt2(data.vteLatest.value)} %` : "—"}
              hint={data.vteLatest ? `del total de viviendas · ${data.vteLatest.label}` : "Sin dato"} />
          </div>
          {data.vte.length ? (
            <section className="card mt-4 p-5" aria-labelledby="vut">
              <h3 id="vut" className="font-semibold">Viviendas turísticas sobre el total (%)</h3>
              <CompareLineChart data={data.vte.map((p) => ({ label: p.label, vut: p.value }))} xKey="label" decimals={2} unit="%"
                series={[{ key: "vut", name: "% viviendas turísticas", color: "var(--series-a)" }]}
                ariaLabel={`Porcentaje de viviendas turísticas en ${name}`} height={240} />
            </section>
          ) : null}
        </>
      )}
      <SourceNote tables={data.tables}
        extra="Indicador de tensión: elaboración propia. Combina la diferencia entre el crecimiento del alquiler y de la renta en los dos últimos años comunes (hasta 70 puntos) y el porcentaje de viviendas turísticas (hasta 30 puntos). Es orientativo y no es una estadística oficial. El índice de alquiler y la estadística de viviendas turísticas son estadísticas experimentales del INE." />
    </div>
  );
}
