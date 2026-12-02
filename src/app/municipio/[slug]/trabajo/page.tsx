import { fichaMeta, loadFicha, resolve, type SlugParams, n0, n2, cnt, ok } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import Link from "next/link";
import { CompareLineChart } from "@/components/charts-lazy";
import { DataTable } from "@/components/DataTable";
import { PROV_CCAA } from "@/lib/viz/data";
import { How } from "@/components/ui";
import { Bars } from "@/components/cruces/Bars";
import { monthLabel, monthShort } from "@/lib/cruces/format";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "trabajo"); }

export default async function Trabajo({ params }: Props) {
  const { slug } = await params;
  const { base, code } = resolve(slug, "trabajo");
  const { name, R, prov, paro, bd, sec, provName, P, L, last, per100, esPer100, provPer100 } = await loadFicha(code);
  const firstOk = paro.findIndex(ok); const idx = (s: (number | null)[], i: number) => { const b = s.find(ok); return ok(s[i]) && b ? Math.round((s[i]! / b) * 1000) / 10 : null; };
  return (
    <>
      <BlockHead id="trabajo" base={base} lead="Paro registrado y a qué se dedicaban." />
        <div className="card p-5">
          <p className="text-[15px]"><b className="dv-bignum text-2xl">{cnt(last)}</b> parados registrados en {monthLabel(R.months[L])} · <b>{per100 != null ? n2.format(per100) : "—"}</b> por 100 habitantes (provincia {provPer100 != null ? n2.format(provPer100) : "—"}, España {n2.format(esPer100)})</p>
          <CompareLineChart xKey="mes" decimals={1} height={240}
            data={R.months.map((mo, i) => ({ mes: monthShort(mo), muni: idx(paro, i), prov: P ? idx(P.paro, i) : null, es: idx(R.es.paro, i) }))}
            series={[{ key: "muni", name, color: "var(--series-a)" }, { key: "prov", name: provName, color: "var(--series-b)", dashed: true }, { key: "es", name: "España", color: "var(--viz-warm)", dashed: true }]}
            ariaLabel={`Paro registrado en ${name}, ${provName} y España, índice base 100`} />
          <DataTable caption={`Paro registrado en ${name}`} columns={["Mes", name, provName, "España"]}
            rows={R.months.map((mo, i) => [monthLabel(mo), cnt(paro[i]), P ? n0.format(P.paro[i]) : "—", n0.format(R.es.paro[i])]).reverse()} />
          {bd && sec ? (
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <Bars title="Por sexo y edad" items={[{ label: "Hombres < 25", v: bd[0] }, { label: "Hombres 25-44", v: bd[1] }, { label: "Hombres ≥ 45", v: bd[2] }, { label: "Mujeres < 25", v: bd[3] }, { label: "Mujeres 25-44", v: bd[4] }, { label: "Mujeres ≥ 45", v: bd[5] }]} />
              <Bars title="Por sector del último empleo" color="var(--series-b)" items={[{ label: "Agricultura", v: sec[0] }, { label: "Industria", v: sec[1] }, { label: "Construcción", v: sec[2] }, { label: "Servicios", v: sec[3] }, { label: "Sin empleo anterior", v: sec[4] }]} />
            </div>
          ) : null}
          <p className="mt-3 text-sm font-semibold"><Link href={`/explorar/comunidades?ccaa=${PROV_CCAA[prov] ?? "00"}`} className="text-accent">Tasa de paro (EPA), IPC y población de tu comunidad →</Link></p>
          <How>Índice base 100 = {firstOk >= 0 ? monthLabel(R.months[firstOk]) : "primer mes"}. Paro registrado del SEPE (demandantes inscritos el último día del mes), no la tasa de paro de la EPA. «Por 100 habitantes» usa toda la población empadronada. El SEPE oculta los valores menores de 5 («&lt;5»).</How>
        </div>
    </>
  );
}
