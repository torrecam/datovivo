import type { Metadata } from "next";
import Link from "next/link";
import { getRadar, getVivienda, validMuni } from "@/lib/cruces/data";
import { provinciaNames } from "@/lib/catalog";
import { monthLabel, monthShort } from "@/lib/cruces/format";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { CrossSource } from "@/components/cruces/CrossSource";
import { CompareLineChart } from "@/components/charts";
import { DataTable } from "@/components/DataTable";
import { Stat } from "@/components/Stat";
import { ShareButton } from "@/components/viz/ShareButton";
import { PageHeader } from "@/components/PageHeader";
import { NextSteps } from "@/components/NextSteps";

export const metadata: Metadata = {
  title: "Radar de tu municipio: paro registrado, población, alquiler y renta",
  description: "El paro registrado mes a mes de cualquiera de los más de 8.000 municipios, comparado con su provincia y con España, con su población, su alquiler y su renta.",
  alternates: { canonical: "/radar" },
  openGraph: { title: "Radar de tu municipio · DatoVivo", description: "Paro registrado, población, alquiler y renta de tu municipio, en un vistazo." },
};

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${n1.format(Math.abs(v))} %`;
const cnt = (v: number | null | undefined) => (v == null ? "—" : v < 0 ? "<5" : n0.format(v));

function Bars({ title, items }: { title: string; items: { label: string; v: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.v));
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((i) => (
          <li key={i.label} className="grid grid-cols-[minmax(0,9rem)_1fr_3.5rem] items-center gap-2 text-[13.5px]">
            <span className="truncate text-muted">{i.label}</span>
            <span className="h-2.5 rounded-full bg-surface-2" aria-hidden="true"><i className="block h-full rounded-full bg-accent" style={{ width: `${(Math.max(0, i.v) / max) * 100}%` }} /></span>
            <span className="text-right tabular-nums">{cnt(i.v)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function RadarPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m: mParam } = await searchParams;
  const R = getRadar(); const V = getVivienda();
  const code = validMuni(mParam, R.munis) ?? "26089";
  const [name, prov, pop, paro, bd, sec, hist] = R.munis[code];
  const P = R.prov[prov]; const provName = provinciaNames[prov] ?? P?.n ?? prov; const provLabel = `Provincia de ${provName}`;
  const L = R.months.length - 1; const last = paro[L];
  const prevM = paro[L - 1]; const prevY = L >= 12 ? paro[L - 12] : null;
  const ok = (v: number | null | undefined): v is number => v != null && v >= 0;
  const per100 = ok(last) && pop ? (last / pop) * 100 : null;
  const provPer100 = P && P.pop ? (P.paro[L] / P.pop) * 100 : null;
  const esPer100 = (R.es.paro[L] / R.es.pop) * 100;
  const peers = Object.entries(R.munis).filter(([, r]) => r[1] === prov && (r[2] ?? 0) >= 1000 && ok(r[3][L])).map(([c, r]) => ({ c, v: (r[3][L]! / r[2]!) * 100 })).sort((a, b) => a.v - b.v);
  const rank = peers.findIndex((x) => x.c === code) + 1;
  const viv = V.munis.find((x) => x[0] === code);
  const idx = (s: (number | null)[], i: number) => { const b = s.find(ok); return ok(s[i]) && b ? Math.round((s[i]! / b) * 1000) / 10 : null; };
  const firstOk = paro.findIndex(ok);
  const histYears = hist ? Object.keys(hist).sort() : [];

  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/radar" title="Radar de" highlight={name}
        lead={`Paro registrado mes a mes, población, alquiler y renta de ${name} (${provName}), comparados con su provincia y con España. Busca cualquier municipio: el enlace guarda tu elección.`}>
        <MuniSearch current={name} />
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={`Paro registrado · ${monthLabel(R.months[L])}`} value={cnt(last)} hint={ok(last) && ok(prevM) ? `${signed((last / prevM - 1) * 100)} respecto al mes anterior` : "Sin variación calculable"} tone="accent" />
        <Stat label="Variación en un año" value={ok(last) && ok(prevY) ? signed((last / prevY - 1) * 100) : "—"} hint={ok(prevY) ? `${cnt(prevY)} parados en ${monthLabel(R.months[L - 12])}` : "Sin dato hace un año"}
          tone={ok(last) && ok(prevY) ? (last < prevY ? "ok" : last > prevY ? "warn" : undefined) : undefined} />
        <Stat label="Parados registrados por cada 100 habitantes" value={per100 != null ? n2.format(per100) : "—"}
          hint={`${provLabel}: ${provPer100 != null ? n2.format(provPer100) : "—"} · España: ${n2.format(esPer100)}`} />
        <Stat label={`Población (padrón ${R.pobYear})`} value={pop ? n0.format(pop) : "—"} hint={rank ? `Puesto ${rank} de ${peers.length} en menos paro por habitante en la provincia (municipios de 1.000 habitantes o más)` : "Municipio de menos de 1.000 habitantes: fuera del ranking"} />
      </div>
      <div className="mt-3"><ShareButton title={`Radar de ${name} · DatoVivo`} text={ok(last) ? `${name}: ${cnt(last)} parados registrados en ${monthLabel(R.months[L])}.` : undefined} /></div>

      <section className="card mt-6 p-5" aria-labelledby="rd-evo">
        <h2 id="rd-evo" className="font-display text-xl font-bold tracking-tight">El paro en {name}, frente a su provincia y España</h2>
        <p className="mt-1 text-sm text-muted">Índice base 100 = {firstOk >= 0 ? monthLabel(R.months[firstOk]) : "primer mes"}. Por debajo de 100, hay menos parados registrados que entonces.</p>
        <CompareLineChart xKey="mes" decimals={1}
          data={R.months.map((mo, i) => ({ mes: monthShort(mo), muni: idx(paro, i), prov: P ? idx(P.paro, i) : null, es: idx(R.es.paro, i) }))}
          series={[{ key: "muni", name, color: "var(--series-a)" }, { key: "prov", name: provLabel, color: "var(--series-b)", dashed: true }, { key: "es", name: "España", color: "var(--viz-warm)", dashed: true }]}
          ariaLabel={`Evolución del paro registrado en ${name}, ${provName} y España, en índice base 100`} />
        <DataTable caption={`Paro registrado en ${name}, ${provName} y España`} columns={["Mes", name, provLabel, "España"]}
          rows={R.months.map((mo, i) => [monthLabel(mo), cnt(paro[i]), P ? n0.format(P.paro[i]) : "—", n0.format(R.es.paro[i])]).reverse()} />
      </section>

      {bd && sec ? (
        <section className="card mt-6 grid gap-6 p-5 md:grid-cols-2" aria-labelledby="rd-who">
          <h2 id="rd-who" className="font-display text-xl font-bold tracking-tight md:col-span-2">¿Quién está en paro? <span className="text-base font-normal text-muted">({monthLabel(R.months[L])})</span></h2>
          <Bars title="Por sexo y edad" items={[
            { label: "Hombres < 25", v: bd[0] }, { label: "Hombres 25-44", v: bd[1] }, { label: "Hombres ≥ 45", v: bd[2] },
            { label: "Mujeres < 25", v: bd[3] }, { label: "Mujeres 25-44", v: bd[4] }, { label: "Mujeres ≥ 45", v: bd[5] },
          ]} />
          <Bars title="Por sector de su último empleo" items={[
            { label: "Agricultura", v: sec[0] }, { label: "Industria", v: sec[1] }, { label: "Construcción", v: sec[2] }, { label: "Servicios", v: sec[3] }, { label: "Sin empleo anterior", v: sec[4] },
          ]} />
        </section>
      ) : null}

      <section className="card mt-6 p-5" aria-labelledby="rd-viv">
        <h2 id="rd-viv" className="font-display text-xl font-bold tracking-tight">Vivienda y renta</h2>
        {viv ? (
          <>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <Stat label={`Alquiler mediano (${V.rentYear})`} value={`${n0.format(viv[3])} €/mes`} hint={viv[6] ? `${viv[6]} m² de mediana · vivienda colectiva` : undefined} />
              <Stat label={`Renta neta media por hogar (${V.rentaYear})`} value={`${n0.format(viv[8])} €`} hint={viv[9] ? `${n0.format(viv[9])} € por persona` : undefined} />
              <Stat label="El alquiler se lleva" value={`${n1.format((viv[3] / (viv[8] / 12)) * 100)} %`} hint="de los ingresos netos de un hogar medio" />
            </div>
            <p className="mt-3"><Link href={`/cuanto-cuesta?m=${code}`} className="font-semibold text-accent">¿Cuánto cuesta vivir en {name}? Alquiler e hipoteca →</Link></p>
          </>
        ) : <p className="mt-2 text-muted">SERPAVI no publica alquiler (menos de 10 viviendas alquiladas declaradas) o el INE no publica renta para este municipio.</p>}
        {histYears.length >= 3 ? (
          <div className="mt-4">
            <h3 className="text-sm font-semibold">Alquiler mediano de vivienda colectiva, {histYears[0]}–{histYears[histYears.length - 1]} (€/mes)</h3>
            <CompareLineChart xKey="year" decimals={0} unit="€/mes" height={220}
              data={histYears.map((y) => ({ year: y, alq: hist![y] }))} series={[{ key: "alq", name: `Alquiler mediano en ${name}`, color: "var(--series-b)" }]}
              ariaLabel={`Alquiler mediano en ${name} de ${histYears[0]} a ${histYears[histYears.length - 1]}`} />
          </div>
        ) : null}
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <Link href={`/mapa?p=${prov}`} className="text-accent">{provName} en el mapa →</Link>
          <Link href={`/hipoteca?p=${prov}`} className="text-accent">Hipoteca o alquiler en {provName} →</Link>
        </p>
      </section>

      <NextSteps from="/radar" />
      <CrossSource
        sources={[
          { key: "sepe", period: `${monthLabel(R.months[0])} a ${monthLabel(R.months[L])}`, fetchedAt: R.fetchedAt, live: false },
          { key: "ine", name: "Padrón continuo: población por municipios (tabla 29005); Atlas de Distribución de Renta de los Hogares", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=29005", period: `padrón a 1 de enero de ${R.pobYear}; renta ${V.rentaYear}`, fetchedAt: R.fetchedAt, live: false },
          { key: "serpavi", period: `2011–${V.rentYear}`, fetchedAt: V.fetchedAt, live: false },
        ]}
        notes={[
          "Paro registrado: demandantes de empleo inscritos en las oficinas públicas el último día del mes. No es la tasa de paro de la EPA (que mide a quien busca empleo, esté inscrito o no).",
          "«Parados por cada 100 habitantes» usa toda la población empadronada (no solo la de 16 a 64 años); sirve para comparar municipios, no es una tasa oficial.",
          "El SEPE oculta los valores inferiores a 5 por secreto estadístico (se muestran como «<5»). Las sumas de provincia y de España se hacen con los valores municipales publicados, así que pueden quedarse algo por debajo del total oficial.",
          "El ranking provincial solo incluye municipios de 1.000 habitantes o más.",
          "Datos del SEPE, padrón, renta y SERPAVI copiados en una instantánea que DatoVivo regenera cada mes, cuando el SEPE publica (los ficheros pesan decenas de megas y no pueden consultarse en cada visita).",
        ]} />
    </div>
  );
}
