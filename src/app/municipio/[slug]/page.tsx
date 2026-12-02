import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getEuribor, getEuropa, getRadar, getTasado, getVivienda, lastOf, latestTasado, validMuni } from "@/lib/cruces/data";
import { cheapest, getCarburantes, summarize } from "@/lib/cruces/fuel";
import { getCalor } from "@/lib/cruces/calor";
import { gemelos, GEMELO_FEATS, GEMELO_MIN_POP, PROV_NUTS2, viviendaOf } from "@/lib/cruces/ficha";
import { provinciaNames } from "@/lib/catalog";
import { monthLabel, monthShort } from "@/lib/cruces/format";
import { cuota, SUPUESTOS_BASE } from "@/lib/cruces/mortgage";
import { muniHref, slugify } from "@/lib/place";
import { Kpi, How, vs } from "@/components/ui";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { RememberPlace } from "@/components/cruces/RememberPlace";
import { Bars, HeatStripes } from "@/components/cruces/Bars";
import { CrossSource } from "@/components/cruces/CrossSource";
import { CompareLineChart } from "@/components/charts";
import { DataTable } from "@/components/DataTable";
import { ShareButton } from "@/components/viz/ShareButton";
import { NextSteps } from "@/components/NextSteps";

export const revalidate = 1800;
export const dynamicParams = true;
export async function generateStaticParams() { return []; } // se generan al primer acceso y se cachean (ISR)

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
const n3 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 3, maximumFractionDigits: 3, useGrouping: "always" });
const cnt = (v: number | null | undefined) => (v == null ? "—" : v < 0 ? "<5" : n0.format(v));
const ok = (v: number | null | undefined): v is number => v != null && v >= 0;
const C = { sitio: "#14b8a6", casa: "#6366f1", bolsillo: "#f59e0b", gente: "#f43f5e", comparar: "#3b82f6" };

function parse(slug: string) {
  const code = validMuni(/^(\d{5})(?:-|$)/.exec(slug)?.[1], getRadar().munis);
  return code ? { code, name: getRadar().munis[code][0] } : null;
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = parse((await params).slug); if (!p) return { title: "Municipio no encontrado" };
  const prov = provinciaNames[p.code.slice(0, 2)] ?? "";
  return {
    title: `${p.name} en datos: alquiler, paro, renta, carburantes y calor`,
    description: `Ficha de ${p.name} (${prov}) con datos oficiales: alquiler e hipoteca frente a la renta, paro registrado, gasolina de hoy, días de calor, población mayor y su municipio gemelo.`,
    alternates: { canonical: muniHref(p.code, p.name) },
    openGraph: { title: `${p.name} en datos · DatoVivo`, description: `Casa, bolsillo, trabajo, gente y clima de ${p.name}, en una pantalla.` },
  };
}

export default async function FichaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = parse(slug); if (!p) notFound();
  const canon = `${p.code}-${slugify(p.name)}`; if (slug !== canon) permanentRedirect(`/municipio/${canon}`);
  const { code, name } = p;
  const [eur, tas, eu, carb] = await Promise.all([getEuribor(), getTasado(), getEuropa(), getCarburantes()]);
  const R = getRadar(), V = getVivienda(), K = getCalor(), F = summarize(carb);
  const [, prov, pop, paro, bd, sec, hist] = R.munis[code];
  const provName = provinciaNames[prov] ?? prov; const P = R.prov[prov];
  const L = R.months.length - 1; const last = paro[L], prevY = paro[L - 12];
  const per100 = ok(last) && pop ? (last / pop) * 100 : null; const esPer100 = (R.es.paro[L] / R.es.pop) * 100; const provPer100 = P ? (P.paro[L] / P.pop) * 100 : null;
  const viv = viviendaOf(code); const inc = viv ? viv[8] / 12 : null;
  const e = lastOf(eur.m); const t = latestTasado(tas)[prov];
  const price = viv && t && viv[6] ? t.v * viv[6] : null;
  const q = price ? cuota(price * (1 - SUPUESTOS_BASE.entrada / 100), e.v + SUPUESTOS_BASE.diferencial, SUPUESTOS_BASE.plazo) : null;
  const esRent = (() => { const a = V.munis.map((x) => x[3]).sort((x, y) => x - y); return a[a.length >> 1]; })();
  const esRenta = (() => { const a = V.munis.map((x) => x[8]).sort((x, y) => x - y); return a[a.length >> 1]; })();
  const fuel = cheapest(carb, code, "g", 5); const fuelS = cheapest(carb, code, "s", 1);
  const k = K.prov[prov];
  const reg = eu.regions.find((r) => r.c === PROV_NUTS2[prov]);
  const twins = gemelos(code).map((g) => ({ ...g, r: R.munis[g.code], v: viviendaOf(g.code) }));
  const firstOk = paro.findIndex(ok); const idx = (s: (number | null)[], i: number) => { const b = s.find(ok); return ok(s[i]) && b ? Math.round((s[i]! / b) * 1000) / 10 : null; };
  const histYears = hist ? Object.keys(hist).sort() : [];
  const rentHist = histYears.map((y) => hist![y]);
  const yoy = ok(last) && ok(prevY) && prevY > 0 ? (last / prevY - 1) * 100 : null;

  const tabs = [["resumen", "Resumen"], ["casa", "🏠 Casa"], ["bolsillo", "💶 Bolsillo"], ["trabajo", "💼 Trabajo"], ["gente", "👥 Gente"], ["clima", "🌡️ Clima"], ["comparar", "🌍 Comparar"]];
  const H2 = ({ id, icon, children, color }: { id: string; icon: string; children: React.ReactNode; color: string }) => (
    <h2 id={`${id}-t`} className="font-display flex items-center gap-2 text-2xl font-bold tracking-tight"><i aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: color }} /><span aria-hidden="true">{icon}</span>{children}</h2>
  );
  const sect = "mt-8 scroll-mt-32";

  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <RememberPlace m={code} n={name} />
      <header>
        <nav aria-label="Estás en" className="dv-eyebrow flex flex-wrap items-center gap-2">
          <Link href="/" className="text-accent no-underline hover:underline">Inicio</Link><span aria-hidden="true">/</span>
          <span className="inline-flex items-center gap-1.5 text-muted"><i aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: C.sitio }} />Mi sitio</span>
        </nav>
        <div className="mt-2 flex flex-wrap items-end gap-x-5 gap-y-1">
          <h1 className="dv-display text-4xl sm:text-6xl">{name} <span className="dv-grad">en datos</span></h1>
          <p className="pb-1 text-muted">📍 {provName} · 👥 {pop ? `${n0.format(pop)} hab. (${R.pobYear})` : "sin dato de padrón"}</p>
        </div>
        <p className="dv-one mt-2">Todo lo que sabemos de tu municipio, en una pantalla. Toca una cifra para ir al detalle.</p>
        <div className="mt-4 flex flex-wrap items-end gap-3"><MuniSearch current={name} path="/municipio" label="Cambiar de municipio" /><ShareButton title={`${name} en datos · DatoVivo`} label="Compartir" className="dv-chip" /></div>
      </header>

      <nav aria-label="Secciones de la ficha" className="dv-tabs sticky top-14 z-30 -mx-4 mt-5 bg-[color-mix(in_srgb,var(--bg)_90%,transparent)] px-4 py-2 backdrop-blur">
        {tabs.map(([id, l]) => <a key={id} href={`#${id}`}>{l}</a>)}
      </nav>

      <section id="resumen" aria-label="Resumen" className="mt-3 grid scroll-mt-32 grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi color={C.casa} icon="🏠" label="Alquiler mediano" value={viv ? n0.format(viv[3]) : "—"} unit={viv ? "€/mes" : undefined} href="#casa"
          delta={viv ? vs(viv[3], esRent, "la mediana") : null} hint={viv && inc ? `${n1.format((viv[3] / inc) * 100)} % de lo que ingresa un hogar` : "SERPAVI no publica dato aquí"} />
        <Kpi color={C.casa} icon="🔑" label="Hipoteca nueva" value={q ? n0.format(q) : "—"} unit={q ? "€/mes" : undefined} href="#casa"
          hint={q && inc && price ? `${n1.format((q / inc) * 100)} % de los ingresos · ${n0.format(viv![6]!)} m²` : "Sin valor tasado o superficie"} />
        <Kpi color={C.bolsillo} icon="💶" label="Renta neta por hogar" value={viv ? n0.format(viv[8]) : "—"} unit={viv ? "€/año" : undefined} href="#bolsillo"
          delta={viv ? vs(viv[8], esRenta, "la mediana", { lowerIsBetter: false }) : null} />
        <Kpi color={C.bolsillo} icon="⛽" label={`50 L de gasóleo${fuel.scope === "prov" ? " (provincia)" : ""}`} value={fuel.items[0] ? n2.format(fuel.items[0].v * 50) : "—"} unit="€" href="#bolsillo"
          delta={fuel.items[0] ? vs(fuel.items[0].v, F.es.g.med, "España") : null} hint={fuel.items[0] ? `en la más barata: ${fuel.items[0].r}` : undefined} />
        <Kpi color={C.sitio} icon="💼" label={`Paro registrado · ${monthShort(R.months[L])}`} value={cnt(last)} href="#trabajo"
          delta={yoy != null ? { text: `${n1.format(Math.abs(yoy))} % en un año`, dir: yoy > 0 ? "up" : yoy < 0 ? "down" : "eq", good: yoy === 0 ? null : yoy < 0 } : null}
          hint={per100 != null ? `${n2.format(per100)} por 100 hab. · España ${n2.format(esPer100)}` : undefined} />
        <Kpi color={C.gente} icon="👵" label={`65 años o más · ${provName}`} value={k?.pct65 != null ? n1.format(k.pct65) : "—"} unit="%" href="#gente"
          hint={k?.pct80 != null ? `${n1.format(k.pct80)} % tiene 80 o más` : undefined} />
        <Kpi color={C.gente} icon="🌡️" label={`Días de 35 °C al año · ${k?.cap ?? ""}`} value={k ? n1.format(k.d35b) : "—"} href="#clima"
          delta={k ? { text: `antes ${n1.format(k.d35a)} (1961-90)`, dir: k.d35b > k.d35a ? "up" : "down", good: k.d35b > k.d35a ? false : true } : null} />
        <Kpi color={C.comparar} icon="🇪🇺" label={reg ? `${reg.n} en la UE` : "Tu región en la UE"} value={reg ? n1.format(reg.v.vida) : "—"} unit="años" href="#comparar"
          delta={reg ? vs(reg.v.vida, eu.eu.vida, "la UE", { unit: "abs", digits: 1, lowerIsBetter: false }) : null} hint="esperanza de vida al nacer" />
      </section>

      <section id="casa" aria-labelledby="casa-t" className={sect}>
        <H2 id="casa" icon="🏠" color={C.casa}>Casa</H2>
        {viv && inc ? (
          <div className="card mt-3 p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Kpi size="md" label="El alquiler se lleva" value={n1.format((viv[3] / inc) * 100)} unit="% de los ingresos" tone={viv[3] / inc < 0.25 ? "ok" : viv[3] / inc < 0.3 ? "warn" : "danger"} />
              <Kpi size="md" label="La mitad de los contratos, entre" value={viv[4] && viv[5] ? `${n0.format(viv[4])}–${n0.format(viv[5])}` : "—"} unit="€/mes" />
              <Kpi size="md" label="Entrada y gastos para comprar" value={price ? n0.format((price * (SUPUESTOS_BASE.entrada + SUPUESTOS_BASE.gastos)) / 100) : "—"} unit="€" hint={price ? `vivienda de unos ${n0.format(price)} €` : undefined} />
            </div>
            {rentHist.length >= 3 ? (
              <CompareLineChart xKey="year" decimals={0} unit="€/mes" height={200} data={histYears.map((y) => ({ year: y, alq: hist![y] }))}
                series={[{ key: "alq", name: `Alquiler mediano en ${name}`, color: "var(--series-b)" }]} ariaLabel={`Alquiler mediano en ${name} de ${histYears[0]} a ${histYears[histYears.length - 1]}`} />
            ) : null}
            <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold"><Link href={`/cuanto-cuesta?m=${code}`} className="text-accent">Cambiar ingresos y supuestos →</Link><Link href={`/hipoteca?p=${prov}`} className="text-accent">Hipoteca o alquiler en {provName} →</Link></p>
            <How>Alquiler: mediana de vivienda colectiva de SERPAVI ({V.rentYear}) ÷ renta neta media del hogar (ADRH {V.rentaYear}) / 12. Hipoteca: valor tasado de {provName} ({t?.q}) × superficie mediana, {100 - SUPUESTOS_BASE.entrada} % financiado a {SUPUESTOS_BASE.plazo} años con Euríbor ({n3.format(e.v)} %) + {n1.format(SUPUESTOS_BASE.diferencial)}. Son medianas: no es una tasación.</How>
          </div>
        ) : <p className="card mt-3 p-5 text-muted">SERPAVI no publica alquiler (menos de 10 viviendas declaradas) o el INE no publica renta para {name}.</p>}
      </section>

      <section id="bolsillo" aria-labelledby="bolsillo-t" className={sect}>
        <H2 id="bolsillo" icon="💶" color={C.bolsillo}>Bolsillo</H2>
        <div className="mt-3 grid items-start gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="grid grid-cols-2 gap-3">
            <Kpi size="md" icon="💶" label={`Renta neta por hogar (${V.rentaYear})`} value={viv ? n0.format(viv[8]) : "—"} unit="€" />
            <Kpi size="md" icon="🧍" label="Renta neta por persona" value={viv?.[9] ? n0.format(viv[9]) : "—"} unit="€" />
            <Kpi size="md" icon="⛽" label="Gasóleo A, mediana" value={fuel.med != null ? n3.format(fuel.med) : "—"} unit="€/l" hint={fuel.scope === "prov" ? `provincia (sin gasolineras en ${name})` : `${fuel.n} gasolineras en ${name}`} />
            <Kpi size="md" icon="⛽" label="Gasolina 95, mediana" value={fuelS.med != null ? n3.format(fuelS.med) : "—"} unit="€/l" hint={`España: ${F.es.s.med != null ? n3.format(F.es.s.med) : "—"} €/l`} />
          </div>
          <div className="card p-5">
            <h3 className="font-display text-lg font-bold">Las más baratas hoy{fuel.scope === "prov" ? ` en ${provName}` : ` en ${name}`}</h3>
            <ol className="mt-2 divide-y divide-border">
              {fuel.items.map((s, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2 text-[14.5px]"><span className="min-w-0"><b>{s.r}</b><span className="block truncate text-[12.5px] text-muted">{s.d}</span></span><span className="tabular-nums font-bold">{n3.format(s.v)} €/l</span></li>
              ))}
            </ol>
            <p className="mt-2 text-sm font-semibold"><Link href={`/deposito?m=${code}`} className="text-accent">Ver el mapa de precios de hoy →</Link></p>
            <How>Precios publicados por las gasolineras en el MITECO ({F.fecha}). Se cruzan con el municipio por su nombre; si no hay ninguna, se muestra la provincia.</How>
          </div>
        </div>
      </section>

      <section id="trabajo" aria-labelledby="trabajo-t" className={sect}>
        <H2 id="trabajo" icon="💼" color={C.sitio}>Trabajo</H2>
        <div className="card mt-3 p-5">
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
          <How>Índice base 100 = {firstOk >= 0 ? monthLabel(R.months[firstOk]) : "primer mes"}. Paro registrado del SEPE (demandantes inscritos el último día del mes), no la tasa de paro de la EPA. «Por 100 habitantes» usa toda la población empadronada. El SEPE oculta los valores menores de 5 («&lt;5»).</How>
        </div>
      </section>

      <section id="gente" aria-labelledby="gente-t" className={sect}>
        <H2 id="gente" icon="👥" color={C.gente}>Gente</H2>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
          <Kpi size="md" icon="👥" label={`Habitantes (${R.pobYear})`} value={pop ? n0.format(pop) : "—"} />
          <Kpi size="md" icon="👵" label={`65 o más en ${provName}`} value={k?.pct65 != null ? n1.format(k.pct65) : "—"} unit="%" />
          <Kpi size="md" icon="🧓" label={`80 o más en ${provName}`} value={k ? n0.format(k.pop80) : "—"} unit="personas" />
        </div>
        <p className="mt-2 text-sm font-semibold"><Link href={`/tu-vida?p=${prov}`} className="text-accent">Tu quinta y tu esperanza de vida en {provName} →</Link></p>
      </section>

      <section id="clima" aria-labelledby="clima-t" className={sect}>
        <H2 id="clima" icon="🌡️" color={C.gente}>Clima</H2>
        {k ? (
          <div className="card mt-3 p-5">
            <p className="text-[15px]">En <b>{k.cap}</b>, de <b>{n1.format(k.d35a)}</b> días de 35 °C al año (1961-1990) a <b className="text-danger">{n1.format(k.d35b)}</b> (1996-2025). Noches tropicales: {n1.format(k.n20a)} → <b>{n1.format(k.n20b)}</b>.</p>
            <HeatStripes series={k.series} first={K.first} label={`Días con máxima de 35 °C o más en ${k.cap} cada año de ${K.first} a ${K.last}`} />
            <p className="mt-2 text-sm font-semibold"><Link href={`/calor?p=${prov}`} className="text-accent">Calor y envejecimiento en todas las provincias →</Link></p>
            <How>Temperaturas diarias del reanálisis ERA5 (Copernicus) en la celda de la capital de provincia, vía Open-Meteo. Es un dato de rejilla (unos 25 km), no de una estación: los valores absolutos pueden diferir de los de AEMET; la tendencia es comparable.</How>
          </div>
        ) : null}
      </section>

      <section id="comparar" aria-labelledby="comparar-t" className={sect}>
        <H2 id="comparar" icon="🌍" color={C.comparar}>Comparar</H2>
        <div className="card mt-3 p-5">
          <h3 className="font-display text-lg font-bold">🪞 Tu municipio gemelo</h3>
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
              <How>Distancia entre cinco rasgos estandarizados ({GEMELO_FEATS.join(", ")}) entre los municipios de {n0.format(GEMELO_MIN_POP)} habitantes o más con todos los datos. Parecido = 100 / (1 + distancia). Es un cálculo de DatoVivo, no una estadística oficial.</How>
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
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold"><Link href={`/cara-a-cara?a=${prov}`} className="text-accent">{provName} cara a cara con otra provincia →</Link><Link href={`/europa?r=${PROV_NUTS2[prov]}`} className="text-accent">Tu región en Europa →</Link></p>
      </section>

      <NextSteps from="/municipio" />
      <CrossSource
        sources={[
          { key: "sepe", period: `${monthLabel(R.months[0])} a ${monthLabel(R.months[L])}`, fetchedAt: R.fetchedAt, live: false },
          { key: "ine", name: "Padrón continuo (29005), Atlas de Distribución de Renta de los Hogares y población por edad (56945)", url: "https://www.ine.es/jaxiT3/Tabla.htm?t=29005", period: `padrón ${R.pobYear}; renta ${V.rentaYear}; edades a ${K.agesDate ?? ""}`, fetchedAt: R.fetchedAt, live: false },
          { key: "serpavi", period: `2011–${V.rentYear}`, fetchedAt: V.fetchedAt, live: false },
          { key: "tasado", period: t?.q ?? "último trimestre", fetchedAt: tas.fetchedAt, live: tas.live },
          { key: "euribor", period: `${monthLabel(e.k)} (${n3.format(e.v)} %)`, fetchedAt: eur.fetchedAt, live: eur.live },
          { key: "miteco", period: `precios del ${F.fecha}`, fetchedAt: F.fetchedAt, live: F.live },
          { key: "openmeteo", period: `${K.first}–${K.last}`, fetchedAt: K.fetchedAt, live: false },
          { key: "eurostat", period: "último año disponible", fetchedAt: eu.fetchedAt, live: eu.live },
        ]}
        notes={["Cada bloque explica su cálculo en su «Cómo se calcula». Las cifras de provincia (edad, clima) y de región (Europa) se aplican al municipio como contexto: no son datos municipales."]} />
    </div>
  );
}
