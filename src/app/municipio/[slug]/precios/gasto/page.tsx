import { fichaMeta, resolve, loadFicha, type SlugParams } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { Kpi, How } from "@/components/ui";
import { CrossSource } from "@/components/cruces/CrossSource";
import { GastoCalendar, type CalYear } from "@/components/v8/GastoCalendar";
import { MonthHeat } from "@/components/v8/MonthHeat";
import { fiesta, getGasto } from "@/lib/cruces/v8-data";
import { fmtDateMadrid } from "@/lib/format";

export const revalidate = 86400;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "precios", "gasto"); }

const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const pct = (x: number) => `${x >= 0 ? "+" : "−"}${Math.abs(Math.round(x))}`;

/** Media de cada mes frente a la media de su año (años completos desde 2015). */
function seasonality(m: Record<string, number>) {
  const years = [...new Set(Object.keys(m).map((k) => k.slice(0, 4)))].filter((y) => y >= "2015" && MES.every((_, i) => m[`${y}-${String(i + 1).padStart(2, "0")}`] != null));
  const acc = MES.map(() => [] as number[]);
  for (const y of years) { const a = MES.map((_, i) => m[`${y}-${String(i + 1).padStart(2, "0")}`]); const mu = a.reduce((s, x) => s + x, 0) / 12; a.forEach((v, i) => acc[i].push((v / mu) * 100)); }
  return { idx: acc.map((a) => a.reduce((s, x) => s + x, 0) / a.length), from: years[0], to: years.at(-1) };
}

export default async function PreciosGasto({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "precios/gasto");
  const { prov, provName } = await loadFicha(code);
  const g = await getGasto(prov);
  const byY = new Map<string, typeof g.days>();
  for (const d of g.days) { const y = d[0].slice(0, 4); if (!byY.has(y)) byY.set(y, []); byY.get(y)!.push(d); }
  const years: CalYear[] = [...byY.entries()].map(([y, a]) => ({
    y, start: a[0][0], v: a.map((d) => d[1]),
    peaks: a.filter((d) => d[1] != null && !d[2]).sort((p, q) => q[1]! - p[1]!).slice(0, 5).map((d) => ({ k: d[0], v: d[1]!, name: fiesta(d[0]) })),
  }));
  const lastFull = [...years].reverse().find((y) => y.v.filter((x) => x != null).length >= 360) ?? years.at(-1)!;
  const rec = lastFull.peaks[0];
  const bf = byY.get(lastFull.y)!.find((d) => fiesta(d[0]) === "Black Friday");
  const sea = g.ccaa ? seasonality(g.ccaa.m) : null;
  const hi = sea ? sea.idx.indexOf(Math.max(...sea.idx)) : 0, lo = sea ? sea.idx.indexOf(Math.min(...sea.idx)) : 0;
  const lastDay = g.days.filter((d) => d[1] != null).at(-1)![0];
  const ccaaName = g.ccaa?.n.replace(/^(.*), (La|El)$/, "$2 $1") ?? provName;
  return (
    <>
      <BlockHead id="precios" base={base} lead="Cuándo se compra: cada casilla, un día." />
      <div className="dv-stagger grid gap-3 sm:grid-cols-3">
        <Kpi size="md" icon="🏆" label={`Día récord de ${lastFull.y} en España`} value={`×${(rec.v / 100).toLocaleString("es-ES", { maximumFractionDigits: 1 })}`} hint={`${rec.name ?? ""} ${rec.k.slice(8)}/${rec.k.slice(5, 7)}: lo que vende un día medio, multiplicado`} color="#e11d48" />
        <Kpi size="md" icon="🛍️" label={`Black Friday ${lastFull.y}`} value={bf?.[1] != null ? `×${(bf[1] / 100).toLocaleString("es-ES", { maximumFractionDigits: 1 })}` : "—"} hint="frente al día medio del año" color="#f97316" />
        <Kpi size="md" icon="🎄" label={`${MES[hi][0].toUpperCase() + MES[hi].slice(1)} frente a ${MES[lo]} en ${ccaaName}`} value={sea ? pct((sea.idx[hi] / sea.idx[lo] - 1) * 100) : "—"} unit="%" hint={sea ? `ventas del comercio minorista, media ${sea.from}–${sea.to}` : "sin serie de la comunidad"} color="#f2b84b" />
      </div>

      <section className="card dv-topline mt-4 p-5" style={{ "--c": "#f59e0b" } as React.CSSProperties}>
        <h3 className="font-display text-lg font-bold">España, día a día</h3>
        <p className="text-[13.5px] text-muted">Ventas del comercio minorista de las grandes empresas · hasta el {fmtDateMadrid(lastDay + "T12:00:00Z")}</p>
        <div className="mt-3"><GastoCalendar years={years} /></div>
        <How>
          <p>El INE publica, para cada día, qué parte de las ventas del mes llevan acumuladas las grandes empresas del comercio minorista (tabla 37808, estadística experimental). La diferencia entre dos días da la cuota de cada día; se multiplica por el nivel de ventas del mes (Índice de Comercio al por Menor, sin estaciones de servicio) y se expresa frente al día medio del año (=100).</p>
          <p>El último día de cada mes cierra el acumulado al 100 % e incluye ajustes del mes; su valor se sustituye por la media de ese mismo día de la semana en el mes (borde fino: no entra en el podio). Son datos nacionales: el INE no publica ventas diarias por provincia.</p>
        </How>
      </section>

      {g.ccaa ? (
        <section className="card mt-4 p-5">
          <h3 className="font-display text-lg font-bold">{ccaaName}, mes a mes</h3>
          <p className="text-[13.5px] text-muted">Cada fila, un año · 100 = mes medio · rojo, picos (diciembre, rebajas de julio); azul, valles</p>
          <div className="mt-3"><MonthHeat m={g.ccaa.m} from={2012} label={`Ventas mensuales del comercio minorista en ${ccaaName} frente a la media de cada año, desde 2012`} /></div>
          <How>
            <p>Índice de Comercio al por Menor por comunidades (INE, tabla 74015): cifra de negocio a precios corrientes, sin estaciones de servicio, serie original (sin corregir estacionalidad). Para el año en curso, la referencia es la media del año anterior.</p>
          </How>
        </section>
      ) : null}

      <p className="mt-4 rounded-xl border border-dashed border-border p-3 text-[13px] text-muted">
        <b className="text-text">Sin datos de tarjetas por provincia.</b> El INE no publica el gasto con tarjeta por provincia ni por semana (su estadística experimental de tarjetas solo cubre a visitantes extranjeros por comunidad y trimestre). La serie provincial de pagos con tarjeta de Dataestur procede de un proveedor privado y su aviso legal prohíbe la reproducción sin autorización, así que no se usa.
      </p>

      <CrossSource
        sources={[
          { key: "ine", name: "Comercio diario al por menor de grandes empresas (CDMGE, tabla 37808, experimental)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=37808", period: `${g.days[0][0].slice(0, 4)} a ${lastDay}`, fetchedAt: g.fetchedAt, live: g.live },
          { key: "ine", name: "Índices de Comercio al por Menor (ICM): nacional y por comunidades autónomas (tabla 74015)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=74015", period: "mensual desde 2000", fetchedAt: g.fetchedAt, live: g.live },
        ]}
        notes={["Datos nacionales (día a día) y de comunidad autónoma (mes a mes): no son cifras del municipio.", "Series consultadas en la API del INE con revalidación diaria; si el INE no responde, se usa la copia del repositorio."]} />
    </>
  );
}
