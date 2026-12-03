import { fichaMeta, loadFicha, resolve, type SlugParams, n0, n1, n3 } from "@/lib/ficha-ctx";
import { Fold } from "@/components/Fold";
import { BlockHead } from "@/components/ficha/BlockHead";
import { CompareLineChart } from "@/components/charts-lazy";
import { SUPUESTOS_BASE } from "@/lib/cruces/mortgage";
import { Kpi, How } from "@/components/ui";
import { Stage } from "@/components/v10/Stage";
import { Bubbles } from "@/components/v9/Bubbles";
import { bubbleData } from "@/lib/cruces/v9-data";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "vivienda"); }

export default async function Vivienda({ params }: Props) {
  const { slug } = await params;
  const { base, code } = resolve(slug, "vivienda");
  const { name, V, hist, provName, viv, inc, e, t, price, histYears } = await loadFicha(code);
  const rentHist = histYears.map((y) => hist![y]);
  const bub = bubbleData(code.slice(0, 2)); const inBub = bub.pts.some((x) => x.c === code);
  return (
    <>
      <BlockHead id="vivienda" base={base} lead="Alquilar o comprar, frente a lo que ingresa un hogar." />
      {bub.pts.length >= 3 ? <Stage title={`Alquiler en movimiento · ${provName}`} source={`MIVAU (SERPAVI) · INE (padrón), ${bub.years[0]}–${bub.years.at(-1)}`} color="#6366f1" hero className="mb-5"><Bubbles years={bub.years} pts={bub.pts} hl={inBub ? code : undefined} label={`Habitantes y alquiler de los municipios de ${provName}`} />{inBub ? null : <p className="mt-2 text-[13px] text-muted">{name} no tiene alquiler publicado todos los años; se muestran los municipios de su provincia.</p>}</Stage> : null}
      {viv && inc ? (
          <Fold title="Ver las cifras: esfuerzo, contratos, entrada y evolución">
            <div className="dv-cards">
              <Kpi size="md" label="El alquiler se lleva" value={n1.format((viv[3] / inc) * 100)} unit="% de los ingresos" tone={viv[3] / inc < 0.25 ? "ok" : viv[3] / inc < 0.3 ? "warn" : "danger"} />
              <Kpi size="md" label="La mitad de los contratos, entre" value={viv[4] && viv[5] ? `${n0.format(viv[4])}–${n0.format(viv[5])}` : "—"} unit="€/mes" />
              <Kpi size="md" label="Entrada y gastos para comprar" value={price ? n0.format((price * (SUPUESTOS_BASE.entrada + SUPUESTOS_BASE.gastos)) / 100) : "—"} unit="€" hint={price ? `vivienda de unos ${n0.format(price)} €` : undefined} />
            </div>
            {rentHist.length >= 3 ? (
              <CompareLineChart xKey="year" decimals={0} unit="€/mes" height={200} data={histYears.map((y) => ({ year: y, alq: hist![y] }))}
                series={[{ key: "alq", name: `Alquiler mediano en ${name}`, color: "var(--series-b)" }]} ariaLabel={`Alquiler mediano en ${name} de ${histYears[0]} a ${histYears[histYears.length - 1]}`} />
            ) : null}
            <How>Alquiler: mediana de vivienda colectiva de SERPAVI ({V.rentYear}) ÷ renta neta media del hogar (ADRH {V.rentaYear}) / 12. Hipoteca: valor tasado de {provName} ({t?.q}) × superficie mediana, {100 - SUPUESTOS_BASE.entrada} % financiado a {SUPUESTOS_BASE.plazo} años con Euríbor ({n3.format(e.v)} %) + {n1.format(SUPUESTOS_BASE.diferencial)}. Son medianas: no es una tasación.</How>
          </Fold>
        ) : <p className="card p-5 text-muted">SERPAVI no publica alquiler (menos de 10 viviendas declaradas) o el INE no publica renta para {name}. Prueba las pestañas Comprar o Evolución.</p>}
    </>
  );
}
