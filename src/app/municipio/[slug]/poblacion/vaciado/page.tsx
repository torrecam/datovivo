import Link from "next/link";
import { fichaMeta, resolve, loadFicha, type SlugParams, n0, n1 } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { Kpi, How } from "@/components/ui";
import { CrossSource } from "@/components/cruces/CrossSource";
import { VaciadoPlayer } from "@/components/v8/VaciadoPlayer";
import { getVaciado, vaciadoSnap } from "@/lib/cruces/v8-data";
import { muniHref } from "@/lib/place";

export const revalidate = 86400;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "poblacion", "vaciado"); }

const sg = (x: number) => `${x >= 0 ? "+" : "−"}${n0.format(Math.abs(Math.round(x)))}`;

export default async function PoblacionVaciado({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "poblacion/vaciado");
  const { name, prov, provName, fuel, F, R } = await loadFicha(code);
  const v = await getVaciado(code); const S = vaciadoSnap();
  const iFirst = v ? v.pop.findIndex((x) => x != null) : -1, iLast = v ? v.pop.findLastIndex((x) => x != null) : -1;
  const p0 = v && iFirst >= 0 ? v.pop[iFirst]! : null, p1 = v && iLast >= 0 ? v.pop[iLast]! : null;
  const peak = v ? Math.max(...v.pop.filter((x): x is number => x != null)) : null;
  const popAt = (y: number) => { if (!v) return null; const k = v.years.indexOf(y); return k >= 0 ? v.pop[k] : null; };
  const rows = v ? [
    { k: "Empresas activas", icon: "🏢", a: v.tot, c: "#a78bfa" },
    { k: "Comercio, transporte y hostelería", icon: "🛒", a: v.com, c: "#f59e0b" },
    { k: "Educación y sanidad", icon: "🏫", a: v.pq, c: "#2dd4bf" },
  ].map((r) => {
    const i0 = r.a.findIndex((x) => x != null), i1 = r.a.findLastIndex((x) => x != null);
    if (i0 < 0 || i1 <= i0) return null;
    const y0 = v.dirYears[i0], y1 = v.dirYears[i1], P0 = popAt(y0), P1 = popAt(y1) ?? p1;
    return { ...r, y0, y1, n0: r.a[i0]!, n1: r.a[i1]!, r0: P0 ? (r.a[i0]! / P0) * 1000 : null, r1: P1 ? (r.a[i1]! / P1) * 1000 : null };
  }).filter((x): x is NonNullable<typeof x> => x != null) : [];
  // Contexto provincial: cuántos municipios tienen hoy menos vecinos que en 1996, y los que más pierden
  const provRows = Object.entries(S.munis).filter(([c, r]) => c.startsWith(prov) && r[2]?.[0] != null && r[2]?.at(-1) != null)
    .map(([c, r]) => ({ c, n: R.munis[c]?.[0] ?? c, d: (r[2]!.at(-1)! / r[2]![0]! - 1) * 100, p: r[2]!.at(-1)! }));
  const losing = provRows.filter((x) => x.d < 0).length; const worst = [...provRows].sort((a, b) => a.d - b.d).slice(0, 6);
  const gas = fuel.scope === "muni" ? fuel.n : 0;
  return (
    <>
      <BlockHead id="poblacion" base={base} lead="Año a año desde 1996: quién se queda y qué servicios quedan." />
      {v && p0 != null && p1 != null ? (
        <section className="card dv-topline p-5" style={{ "--c": "#f43f5e" } as React.CSSProperties}>
          <h3 className="font-display text-lg font-bold">{name}, {v.years[iFirst]}–{v.years[iLast]}</h3>
          <p className="text-[13.5px] text-muted">Cada punto, un 1 % de la población máxima ({n0.format(peak!)} hab.)</p>
          <div className="mt-4"><VaciadoPlayer years={v.years} pop={v.pop} name={name} /></div>
        </section>
      ) : <p className="card p-5 text-muted">Sin serie de padrón para {name}.</p>}

      <div className="dv-stagger mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi size="md" icon="👥" label={`Población desde ${v?.years[iFirst] ?? 1996}`} value={p0 && p1 ? sg((p1 / p0 - 1) * 100) : "—"} unit="%" tone={p0 && p1 && p1 < p0 ? "danger" : "ok"} hint={p0 && p1 ? `${n0.format(p0)} → ${n0.format(p1)} hab.` : undefined} color="#f43f5e" />
        <Kpi size="md" icon="📉" label="Frente a su máximo" value={peak && p1 ? sg((p1 / peak - 1) * 100) : "—"} unit="%" hint={peak && v ? `máximo en ${v.years[v.pop.indexOf(peak)]}` : undefined} color="#fb7185" />
        <Kpi size="md" icon="⛽" label="Gasolineras hoy" value={n0.format(gas)} hint={p1 && gas ? `${n1.format((gas / p1) * 10000)} por 10.000 hab.` : gas ? undefined : `ninguna en el municipio (MITECO, ${F.fecha})`} color="#f59e0b" />
        <Kpi size="md" icon="🗺️" label={`Municipios de ${provName} que han perdido vecinos`} value={`${n0.format(losing)}`} unit={`de ${n0.format(provRows.length)}`} hint="padrón actual frente a 1996" color="#a78bfa" />
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-5">
          <h3 className="font-display text-lg font-bold">Lo que queda abierto</h3>
          <p className="text-[13.5px] text-muted">Empresas activas por cada 1.000 habitantes · {rows[0]?.y0 ?? 2012} frente a {rows[0]?.y1 ?? ""}</p>
          {rows.length ? (
            <ul className="mt-3 space-y-4">
              {rows.map((r) => (
                <li key={r.k}>
                  <div className="flex items-baseline justify-between gap-3 text-[14px]"><b>{r.icon} {r.k}</b><span className={`tabular-nums font-bold ${r.n1 < r.n0 ? "text-danger" : "text-ok"}`}>{n0.format(r.n0)} → {n0.format(r.n1)} ({sg((r.n1 / r.n0 - 1) * 100)} %)</span></div>
                  {[{ y: r.y0, x: r.r0, o: 0.45 }, { y: r.y1, x: r.r1, o: 1 }].map((b) => (
                    <div key={b.y} className="mt-1 grid grid-cols-[2.6rem_1fr_3.2rem] items-center gap-2 text-[12.5px]">
                      <span className="text-faint tabular-nums">{b.y}</span>
                      <span className="h-3 rounded-full bg-surface-2" aria-hidden="true"><i className="dv-barx block h-full rounded-full" style={{ width: `${((b.x ?? 0) / Math.max(r.r0 ?? 0, r.r1 ?? 0, 0.001)) * 100}%`, background: r.c, opacity: b.o }} /></span>
                      <span className="text-right tabular-nums">{b.x != null ? n1.format(b.x) : "—"}</span>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-muted">El INE no publica el desglose de empresas de {name} (municipio pequeño o dato protegido por secreto estadístico).</p>}
          <How>
            <p>Directorio Central de Empresas (DIRCE, INE, tabla 4721): empresas activas con sede en el municipio a 1 de enero, por sección de actividad. «Comercio, transporte y hostelería» son las secciones G a I; «Educación y sanidad», P y Q (incluye servicios sociales). Se dividen por el padrón del mismo año.</p>
            <p>Cuenta empresas, no locales: una cadena con sede fuera no suma aquí. Para municipios pequeños el INE omite algunas secciones.</p>
          </How>
        </section>
        <section className="card p-5">
          <h3 className="font-display text-lg font-bold">Los que más se vacían</h3>
          <p className="text-[13.5px] text-muted">{provName} · población actual frente a 1996</p>
          <ol className="mt-3 space-y-2">
            {worst.map((x, i) => (
              <li key={x.c} className={`grid grid-cols-[1.4rem_minmax(0,1fr)_4.2rem] items-center gap-2 text-[13.5px] ${x.c === code ? "font-bold" : ""}`}>
                <span className="text-faint tabular-nums">{i + 1}</span>
                <Link href={`${muniHref(x.c, x.n)}/poblacion/vaciado`} className="truncate text-text no-underline hover:underline">{x.n} <small className="text-muted">· {n0.format(x.p)} hab.</small></Link>
                <span className="text-right font-bold tabular-nums text-danger">{sg(x.d)} %</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <p className="mt-4 rounded-xl border border-dashed border-border p-3 text-[13px] text-muted">
        <b className="text-text">Por qué no hay farmacias ni colegios año a año.</b> No existe un histórico abierto y con licencia de reutilización de aperturas y cierres de farmacias, colegios o gasolineras por municipio. Se usa lo que sí existe: empresas activas por sector (DIRCE, desde 2012) y las gasolineras que publican precio hoy (MITECO).
      </p>

      <CrossSource
        sources={[
          { key: "ine", name: "Cifras oficiales de población de los municipios: revisión del padrón (tabla 29005)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=29005", period: v ? `${v.years[iFirst]}–${v.years[iLast]} (sin 1997: no hubo revisión)` : "1996–", fetchedAt: v?.fetchedAt ?? S.fetchedAt, live: !!v?.live },
          { key: "ine", name: "Directorio Central de Empresas: empresas por municipio y actividad principal (tabla 4721)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=4721", period: `${S.dirYears[0]}–${v?.dirYears.at(-1) ?? S.dirYears.at(-1)}`, fetchedAt: v?.fetchedAt ?? S.fetchedAt, live: !!v?.live },
          { key: "miteco", period: `precios del ${F.fecha}`, fetchedAt: F.fetchedAt, live: F.live },
        ]}
        notes={["Padrón y total de empresas se consultan en la API del INE con revalidación diaria; el desglose por sectores sale de la copia del repositorio (npm run vaciado:data)."]} />
    </>
  );
}
