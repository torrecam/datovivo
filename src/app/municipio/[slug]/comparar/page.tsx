import { fichaMeta, loadFicha, resolve, type SlugParams, n0, n1 } from "@/lib/ficha-ctx";
import { BlockHead } from "@/components/ficha/BlockHead";
import Link from "next/link";
import { provinciaNames } from "@/lib/catalog";
import { muniHref } from "@/lib/place";
import { Kpi, How, vs } from "@/components/ui";
import { GEMELO_FEATS, GEMELO_MIN_POP, PROV_NUTS2 } from "@/lib/cruces/ficha";
import { HuellaHero } from "@/components/v10/HuellaHero";

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "comparar"); }

export default async function Comparar({ params }: Props) {
  const { slug } = await params;
  const { code, base } = resolve(slug, "comparar");
  const { name, prov, provName, reg, twins, eu } = await loadFicha(code);
  return (
    <>
      <BlockHead id="comparar" base={base} lead="Municipios que se le parecen y su región frente a Europa." />
      <div className="mb-5"><HuellaHero code={code} name={name} /></div>
        <div className="card p-5">
          <h3 className="font-display text-lg font-bold">🪞 Su municipio gemelo</h3>
          {twins.length ? (
            <>
              <p className="text-sm text-muted">Los de otras provincias que más se parecen a {name} en tamaño, renta, alquiler y paro.</p>
              <ul className="mt-3 grid gap-3 md:grid-cols-3">
                {twins.map((g) => (
                  <li key={g.code}>
                    <Link href={muniHref(g.code, g.r[0])} className="block h-full rounded-2xl border border-border bg-surface-2 p-4 no-underline hover:border-accent">
                      <span className="text-[12px] text-muted">{provinciaNames[g.code.slice(0, 2)]} · parecido {g.sim} %</span>
                      <b className="font-display block text-xl text-text">{g.r[0]}</b>
                      <span className="mt-1 block text-[13px] text-muted">👥 {n0.format(g.r[2] ?? 0)} · 🏠 {g.v ? n0.format(g.v[3]) : "—"} € · 💶 {g.v ? n0.format(g.v[8]) : "—"} €</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <How>Distancia entre cinco rasgos estandarizados ({GEMELO_FEATS.join(", ")}) entre los municipios de {n0.format(GEMELO_MIN_POP)} habitantes o más con todos los datos. Parecido = 100 / (1 + distancia). Es un cálculo de Powstats, no una estadística oficial.</How>
            </>
          ) : <p className="mt-1 text-sm text-muted">Hace falta alquiler, renta y paro publicados y al menos {n0.format(GEMELO_MIN_POP)} habitantes para buscar gemelos.</p>}
        </div>
        {reg ? (
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi size="md" icon="💰" label={`PIB por habitante · ${reg.n}`} value={n0.format((reg.v.pib / eu.eu.pib) * 100)} unit="% de la UE" />
            <Kpi size="md" icon="💼" label="Tasa de paro (EPA/Eurostat)" value={n1.format(reg.v.paro)} unit="%" delta={vs(reg.v.paro, eu.eu.paro, "la UE", { unit: "pp", digits: 1 })} />
            <Kpi size="md" icon="🎂" label="Edad mediana" value={n1.format(reg.v.edad)} unit="años" hint={`UE: ${n1.format(eu.eu.edad)}`} />
            <Kpi size="md" icon="🎓" label="Con estudios superiores (25-64)" value={n1.format(reg.v.univ)} unit="%" delta={vs(reg.v.univ, eu.eu.univ, "la UE", { unit: "pp", digits: 1, lowerIsBetter: false })} />
          </div>
        ) : null}
        <p className="mt-3 flex flex-wrap gap-2 text-sm font-semibold"><Link href={`/comparar?a=${prov}`} className="dv-chip no-underline">🆚 {provName} cara a cara</Link><Link href={`/comparar/europa?r=${PROV_NUTS2[prov]}`} className="dv-chip no-underline">🇪🇺 Tu región en Europa</Link><Link href={`/comparar/gemelo?m=${code}`} className="dv-chip no-underline">🪞 Todos sus gemelos</Link></p>
    </>
  );
}
