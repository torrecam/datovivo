import Link from "next/link";
import { muniHref } from "@/lib/place";
import { fichaMeta, resolve, loadFicha, type SlugParams, n0, n2 } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { Kpi, How } from "@/components/ui";
import { CrossSource } from "@/components/cruces/CrossSource";
import { DualSeries, TurScatter } from "@/components/v8/Turismo";
import { getTurismo, turismoCross, turismoSnap } from "@/lib/cruces/v8-data";

export const revalidate = 86400;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "vivienda", "turismo"); }

const sg = (x: number) => `${x >= 0 ? "+" : "−"}${n0.format(Math.abs(Math.round(x)))}`;
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const per = (p: string) => `${MES[+p.slice(5) - 1]} ${p.slice(0, 4)}`;

export default async function ViviendaTurismo({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "vivienda/turismo");
  const { name, R, V, prov, provName, hist } = await loadFicha(code);
  const t = await getTurismo(code);
  const X = turismoCross(R.munis as never);
  const me = X.pts.find((p) => p.c === code);
  const S = turismoSnap(); const iL = S.periods.length - 1;
  const rankProv = Object.entries(S.munis).filter(([c, r]) => c.startsWith(prov) && r[2][iL] != null && (r[1][iL] ?? 0) >= 10)
    .map(([c, r]) => ({ c, n: R.munis[c]?.[0] ?? c, pct: r[2][iL]!, vt: r[1][iL]!, dr: X.pts.find((p) => p.c === c)?.dr ?? null }))
    .sort((a, b) => b.pct - a.pct);
  const top = rankProv.slice(0, 8); const myRank = rankProv.findIndex((x) => x.c === code);
  const pctMax = Math.max(...top.map((x) => x.pct), 0.1);
  const lastI = t ? t.vt.findLastIndex((v) => v != null) : -1;
  const firstI = t ? t.vt.findIndex((v) => v != null) : -1;
  const rho = X.rho; const nBig = X.pts.filter((p) => p.vt1 >= 50).length;
  const verdict = Math.abs(rho) < 0.2 ? "No: apenas se mueven juntos" : rho > 0 ? "Algo, sí" : "Al revés";
  return (
    <>
      <BlockHead id="vivienda" base={base} lead="Pisos turísticos y alquiler: ¿suben juntos?" />
      {t && lastI >= 0 ? (
        <>
          <div className="dv-stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi size="md" icon="🧳" label={`Viviendas turísticas (${per(t.periods[lastI])})`} value={n0.format(t.vt[lastI]!)} hint={firstI >= 0 && firstI !== lastI ? `${sg((t.vt[lastI]! / t.vt[firstI]! - 1) * 100)} % desde ${per(t.periods[firstI])}` : undefined} color="#f43f5e" />
            <Kpi size="md" icon="🏘️" label="De cada 100 viviendas" value={t.pct[t.pct.findLastIndex((v) => v != null)] != null ? n2.format(t.pct[t.pct.findLastIndex((v) => v != null)]!) : "—"} unit="%" hint={myRank >= 0 ? `puesto ${myRank + 1} de ${rankProv.length} en ${provName}` : undefined} color="#f43f5e" />
            <Kpi size="md" icon="🔑" label={`Alquiler ${X.ry0}→${X.ry1}`} value={me ? sg(me.dr) : "—"} unit="%" hint={hist?.[X.ry1] ? `${n0.format(hist[X.ry1])} €/mes en ${X.ry1}` : "sin dato SERPAVI"} color="#2dd4bf" />
            <Kpi size="md" icon="🔗" label={`¿Suben juntos? (${n0.format(nBig)} municipios)`} value={rho.toLocaleString("es-ES", { maximumFractionDigits: 2, minimumFractionDigits: 2 })} hint={verdict} color="#a78bfa" />
          </div>

          <section className="card dv-topline mt-4 p-5" style={{ "--c": "#f43f5e" } as React.CSSProperties}>
            <h3 className="font-display text-lg font-bold">{name}: <span style={{ color: "#f43f5e" }}>viviendas turísticas</span> y <span className="text-accent">alquiler mediano</span></h3>
            {hist && Object.keys(hist).length > 1 ? <div className="mt-3"><DualSeries periods={t.periods} vt={t.vt} rent={hist} name={name} /></div> : <p className="mt-2 text-muted">Sin serie de alquiler SERPAVI para {name}.</p>}
          </section>
        </>
      ) : <p className="card p-5 text-muted">El INE no publica viviendas turísticas para {name}.</p>}

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="card p-5">
          <h3 className="font-display text-lg font-bold">Cada punto, un municipio</h3>
          <p className="text-[13.5px] text-muted">{provName} en color · gris, el resto de España (≥50 viviendas turísticas) · tamaño = nº de viviendas</p>
          <div className="mt-2"><TurScatter pts={X.pts} hl={code} prov={prov} from={X.from} to={X.to} label={`Cambio de viviendas turísticas (${X.from} a ${X.to}) frente al cambio del alquiler mediano (${X.ry0} a ${X.ry1}) por municipio`} /></div>
          <How>
            <p>Eje x: variación de viviendas turísticas entre {per(X.from)} y {per(X.to)} (INE, medición experimental; agosto frente a agosto). Eje y: variación del alquiler mediano de vivienda colectiva entre {X.ry0} y {X.ry1} (SERPAVI, MIVAU). Solo municipios con al menos 10 viviendas turísticas en ambas fechas y dato de alquiler; los extremos se recortan al borde.</p>
            <p>«¿Suben juntos?» es la correlación de rangos de Spearman entre ambas variaciones en los {n0.format(nBig)} municipios con 50 o más viviendas turísticas: 1 sería «siempre juntos», 0 «sin relación». Correlación no implica causa.</p>
          </How>
        </section>
        <section className="card p-5">
          <h3 className="font-display text-lg font-bold">Más turísticos de {provName}</h3>
          <p className="text-[13.5px] text-muted">% de viviendas que son turísticas · {per(S.periods[iL])} · con 10 o más</p>
          <ol className="mt-3 space-y-2">
            {top.map((x, i) => (
              <li key={x.c} className={`grid grid-cols-[1.4rem_minmax(0,8.5rem)_1fr_3.2rem] items-center gap-2 text-[13.5px] ${x.c === code ? "font-bold" : ""}`}>
                <span className="text-faint tabular-nums">{i + 1}</span>
                <Link href={`${muniHref(x.c, x.n)}/vivienda/turismo`} className="truncate text-text no-underline hover:underline">{x.n}</Link>
                <span className="h-2.5 rounded-full bg-surface-2" aria-hidden="true"><i className="dv-barx block h-full rounded-full" style={{ width: `${(x.pct / pctMax) * 100}%`, background: "#f43f5e" }} /></span>
                <span className="text-right tabular-nums">{n2.format(x.pct)} %</span>
              </li>
            ))}
          </ol>
          {myRank >= 8 ? <p className="mt-2 text-[13px] text-muted">{name}: puesto {myRank + 1} ({n2.format(rankProv[myRank].pct)} %)</p> : null}
          <p className="mt-3 text-sm font-semibold"><Link href={`/explorar/turismo?p=${prov}`} className="text-accent">Ranking de toda España →</Link></p>
        </section>
      </div>

      <CrossSource
        sources={[
          { key: "ine", name: "Medición del número de viviendas turísticas en España (estadística experimental, tablas 39363 y 39366)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=39363", period: `${per(S.periods[0])} a ${t ? per(t.periods.at(-1)!) : per(S.periods[iL])}`, fetchedAt: t?.fetchedAt ?? S.fetchedAt, live: !!t?.live },
          { key: "serpavi", period: `2011–${V.rentYear}`, fetchedAt: V.fetchedAt, live: false },
        ]}
        notes={["El INE cuenta las viviendas anunciadas en grandes plataformas (Airbnb, Booking, Vrbo) y las depura; es estadística experimental.", "El INE también publica el dato por distritos, pero solo como fichero descargable; aquí se usa el municipio.", "SERPAVI se basa en los depósitos de fianza: refleja contratos nuevos de vivienda colectiva."]} />
    </>
  );
}
