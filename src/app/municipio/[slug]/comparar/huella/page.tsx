import { fichaMeta, resolve, loadFicha, type SlugParams, n0, n1, n2 } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import { CrossSource } from "@/components/cruces/CrossSource";
import { How } from "@/components/ui";
import { Huella, type HuellaSet } from "@/components/v9/Huella";
import { HUELLA_AXES, huella } from "@/lib/cruces/v9-data";
import { turismoSnap, vaciadoSnap } from "@/lib/cruces/v8-data";

export const revalidate = 86400;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "comparar", "huella"); }

const fmt: Record<string, (v: number) => string> = {
  renta: (v) => `${n0.format(v)} €`, alq: (v) => `${n0.format(v)} €`, esf: (v) => `${n0.format(v * 100)} %`, paro: (v) => `${n1.format(v)} %`,
  vt: (v) => `${n2.format(v)} %`, crec: (v) => `${v >= 0 ? "+" : "−"}${n0.format(Math.abs(v))} %`, emp: (v) => n1.format(v),
};

export default async function CompararHuella({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "comparar/huella");
  const { name, prov, provName, R, V, twins } = await loadFicha(code);
  const H = huella();
  const set = (id: string, n: string): HuellaSet => ({ id, n, v: HUELLA_AXES.map((a) => H.pct[id]?.[a.k] ?? null), raw: HUELLA_AXES.map((a) => { const x = H.vals[id]?.[a.k]; return x == null ? "—" : fmt[a.k](x); }) });
  const medSet: HuellaSet = { id: "es", n: "Mediana de España", v: HUELLA_AXES.map(() => 50), raw: HUELLA_AXES.map((a) => (H.med[a.k] == null ? "—" : fmt[a.k](H.med[a.k]!))) };
  const big = Object.entries(R.munis).filter(([c]) => c.startsWith(prov) && c !== code).sort((a, b) => (b[1][2] ?? 0) - (a[1][2] ?? 0))[0];
  const others = [medSet, ...(big ? [set(big[0], big[1][0])] : []), ...twins.slice(0, 2).map((t) => set(t.code, t.r[0]))];
  const me = set(code, name);
  const hi = HUELLA_AXES.map((a, i) => ({ a, v: me.v[i] })).filter((x) => x.v != null).sort((x, y) => y.v! - x.v!);
  const T = turismoSnap(), S = vaciadoSnap();
  return (
    <>
      <BlockHead id="comparar" base={base} lead="Siete cifras, un dibujo: dónde destaca y dónde se queda atrás." />
      <section className="card dv-topline p-4 sm:p-5" style={{ "--c": "#f43f5e" } as React.CSSProperties}>
        <h3 className="font-display text-lg font-bold">La huella de {name}</h3>
        <p className="text-[13.5px] text-muted">Percentil entre los municipios de España: 0, el más bajo; 100, el más alto · línea discontinua gris, la mediana</p>
        <div className="mt-2"><Huella axes={HUELLA_AXES.map((a) => a.l)} me={me} others={others} /></div>
        {hi.length >= 2 ? <p className="mt-3 text-[14px]">Más alto: <b>{hi[0].a.l.toLowerCase()}</b> (percentil {hi[0].v}) · más bajo: <b>{hi.at(-1)!.a.l.toLowerCase()}</b> (percentil {hi.at(-1)!.v})</p> : null}
        <How><p>Para cada indicador se ordenan todos los municipios con dato y se da la posición de {name} de 0 a 100. Renta neta media por hogar y alquiler mediano (ADRH y SERPAVI, {V.rentYear}); esfuerzo = alquiler ÷ renta mensual del hogar; paro registrado por cada 100 habitantes (SEPE); % de viviendas turísticas (INE, {T.periods.at(-1)}); variación del padrón desde 1996; empresas activas por 1.000 habitantes (DIRCE {S.dirYears.at(-1)}). Comparaciones: el mayor municipio de {provName} y sus municipios gemelos.</p></How>
      </section>
      <CrossSource sources={[
        { key: "ine", name: "Atlas de Distribución de Renta, padrón (29005), viviendas turísticas (39366) y DIRCE (4721)", url: "https://www.ine.es", period: `renta ${V.rentaYear}; padrón 1996–${S.years.at(-1)}; DIRCE ${S.dirYears.at(-1)}`, fetchedAt: S.fetchedAt, live: false },
        { key: "serpavi", period: String(V.rentYear), fetchedAt: V.fetchedAt, live: false },
        { key: "sepe", period: R.months.at(-1)!, fetchedAt: R.fetchedAt, live: false },
      ]} notes={["Los percentiles se calculan sobre las copias del repositorio de cada fuente (npm run cruces:data y npm run v8:data)."]} />
    </>
  );
}
