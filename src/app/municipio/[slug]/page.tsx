import { fichaMeta, loadFicha, resolve, type SlugParams, n0, n1, n2, cnt, COL } from "@/lib/ficha-ctx";
import { Fold } from "@/components/Fold";
import { provinciaNames } from "@/lib/catalog";
import { Kpi, vs } from "@/components/ui";
import { monthShort } from "@/lib/cruces/format";
import { GEMELO_MIN_POP } from "@/lib/cruces/ficha";
import Link from "next/link";
import { BLOCKS } from "@/lib/site";
import { Stage } from "@/components/v10/Stage";
import { LifeLine } from "@/components/v10/LifeLine";
import { lifeChapters } from "@/lib/cruces/v10-data";

const TEASER: Record<string, string> = { vivienda: "Alquilar, comprar, evolución y tensión", precios: "Gasolineras más baratas, depósito y tu inflación", trabajo: "Paro mes a mes, por edad y sector", poblacion: "Pirámide y tu quinta", clima: "Días de 35 °C desde 1961", comparar: "Gemelos y tu región en Europa" };

export const revalidate = 1800;
type Props = { params: SlugParams };
export async function generateMetadata({ params }: Props) { return fichaMeta((await params).slug, "resumen"); }

export default async function Resumen({ params }: Props) {
  const { slug } = await params;
  const { base, code, name } = resolve(slug, "");
  const { R, F, provName, L, last, per100, esPer100, viv, inc, price, q, esRent, esRenta, fuel, k, twins, yoy } = await loadFicha(code);
  const life = lifeChapters(code);
  return (
    <>
      {life.length ? <Stage title={`La línea de vida de ${name}`} source="INE (padrón, DIRCE) · MIVAU (SERPAVI) · SEPE" color="#14b8a6" hero className="mb-4"><LifeLine chapters={life.slice(0, 1)} grid /></Stage> : null}
      {life.length > 1 ? <Fold className="mb-6" title={`Ver ${life.length - 1} capítulos más: ${life.slice(1).map((c) => c.kicker.toLowerCase()).join(", ")}`}><LifeLine chapters={life.slice(1)} grid start={1} /></Fold> : null}
      <p className="mb-6"><Link href={`/tu-historia?m=${code}`} className="dv-cta !text-base !py-3">✨ Ver la historia de {name} en tarjetas</Link></p>
      <section aria-label="Resumen" className="dv-stagger dv-cards-sm">
        <Kpi color={COL.casa} icon="🏠" label="Alquiler mediano" value={viv ? n0.format(viv[3]) : "—"} unit={viv ? "€/mes" : undefined} href={`${base}/vivienda`}
          delta={viv ? vs(viv[3], esRent, "la mediana") : null} hint={viv && inc ? `${n1.format((viv[3] / inc) * 100)} % de lo que ingresa un hogar` : "SERPAVI no publica dato aquí"} />
        <Kpi color={COL.casa} icon="🔑" label="Hipoteca nueva" value={q ? n0.format(q) : "—"} unit={q ? "€/mes" : undefined} href={`${base}/vivienda`}
          hint={q && inc && price ? `${n1.format((q / inc) * 100)} % de los ingresos · ${n0.format(viv![6]!)} m²` : "Sin valor tasado o superficie"} />
        <Kpi color={COL.bolsillo} icon="⛽" label={`50 L de gasóleo${fuel.scope === "prov" ? " (provincia)" : ""}`} value={fuel.items[0] ? n2.format(fuel.items[0].v * 50) : "—"} unit="€" href={`${base}/precios`}
          delta={fuel.items[0] ? vs(fuel.items[0].v, F.es.g.med, "España") : null} hint={fuel.items[0] ? `en la más barata: ${fuel.items[0].r}` : undefined} />
        <Kpi color={COL.bolsillo} icon="💶" label="Renta neta por hogar" value={viv ? n0.format(viv[8]) : "—"} unit={viv ? "€/año" : undefined} href={`${base}/precios`}
          delta={viv ? vs(viv[8], esRenta, "la mediana", { lowerIsBetter: false }) : null} />
      </section>
      <Fold className="mt-3" title="Ver 4 datos más: paro, edad, calor y gemelo"><section aria-label="Más datos" className="dv-cards-sm">
        <Kpi color={COL.trabajo} icon="💼" label={`Paro registrado · ${monthShort(R.months[L])}`} value={cnt(last)} href={`${base}/trabajo`}
          delta={yoy != null ? { text: `${n1.format(Math.abs(yoy))} % en un año`, dir: yoy > 0 ? "up" : yoy < 0 ? "down" : "eq", good: yoy === 0 ? null : yoy < 0 } : null}
          hint={per100 != null ? `${n2.format(per100)} por 100 hab. · España ${n2.format(esPer100)}` : undefined} />
        <Kpi color={COL.gente} icon="👵" label={`65 años o más · ${provName}`} value={k?.pct65 != null ? n1.format(k.pct65) : "—"} unit="%" href={`${base}/poblacion`}
          hint={k?.pct80 != null ? `${n1.format(k.pct80)} % tiene 80 o más` : undefined} />
        <Kpi color={COL.clima} icon="🌡️" label={`Días de 35 °C al año · ${k?.cap ?? ""}`} value={k ? n1.format(k.d35b) : "—"} href={`${base}/clima`}
          delta={k ? { text: `antes ${n1.format(k.d35a)} (1961-90)`, dir: k.d35b > k.d35a ? "up" : "down", good: k.d35b > k.d35a ? false : true } : null} />
        <Kpi color={COL.comparar} icon="🪞" label="Su municipio gemelo" value={twins[0] ? twins[0].r[0] : "—"} href={`${base}/comparar`}
          hint={twins[0] ? `${provinciaNames[twins[0].code.slice(0, 2)]} · ${twins[0].sim} % parecido` : `necesita ${n0.format(GEMELO_MIN_POP)} hab. y datos completos`} />
      </section></Fold>
      <nav aria-label="Más de la ficha" className="dv-reveal mt-8">
        <h2 className="text-[13px] font-bold uppercase tracking-wider text-muted">Sigue explorando {name}</h2>
        <ul className="dv-cards mt-3">
          {BLOCKS.filter((b) => b.id !== "resumen").map((b) => (
            <li key={b.id} className="min-w-0">
              <Link href={`${base}/${b.id}`} className="card dv-kpi dv-lift flex items-center gap-3 p-3.5 text-text no-underline" style={{ "--c": b.color } as React.CSSProperties}>
                <span aria-hidden="true" className="dv-blockic shrink-0">{b.icon}</span>
                <span className="min-w-0"><b className="font-display block text-[17px]">{b.title}</b><span className="block truncate text-[13px] text-muted">{TEASER[b.id]}</span></span>
                <span aria-hidden="true" className="dv-go ml-auto font-bold" style={{ color: b.color }}><span>→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
