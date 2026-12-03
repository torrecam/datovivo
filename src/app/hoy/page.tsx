import type { Metadata } from "next";
import Link from "next/link";
import { getRadar } from "@/lib/cruces/data";
import { cheapest, getCarburantes } from "@/lib/cruces/fuel";
import { getCalor } from "@/lib/cruces/calor";
import { gemelos, viviendaOf } from "@/lib/cruces/ficha";
import { getHoy } from "@/lib/hoy";
import { muniHref } from "@/lib/place";
import { BLOCKS, COMPARAR, EXPLORAR } from "@/lib/site";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { MyPlaceLink } from "@/components/cruces/MyPlaceLink";
import { Spark } from "@/components/Spark";
import { LiveRail } from "@/components/v10/LiveRail";

export const revalidate = 1800;
export const metadata: Metadata = { title: "Explorar todo: hoy en los datos", alternates: { canonical: "/hoy" } };
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
const dateEs = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid" });

export default async function Hoy() {
  const R = getRadar(); const total = Object.keys(R.munis).length;
  const code = "26089"; const [name, prov, pop, paro] = R.munis[code]; const L = R.months.length - 1;
  const [hoy, carb] = await Promise.all([getHoy(), getCarburantes()]);
  const v = viviendaOf(code); const k = getCalor().prov[prov]; const fuel = cheapest(carb, code, "g", 1); const tw = gemelos(code)[0];
  const quick = ["28079", "08019", "41091", "46250", "50297"].filter((c) => R.munis[c]);
  const B = Object.fromEntries(BLOCKS.map((b) => [b.id, b]));
  const ex = muniHref(code, name);
  const preview = [
    { b: B.vivienda, v: v ? `${n0.format(v[3])} €/mes` : "—", l: "alquiler mediano" },
    { b: B.precios, v: fuel.items[0] ? `${n2.format(fuel.items[0].v * 50)} €` : "—", l: "50 L de gasóleo hoy" },
    { b: B.trabajo, v: paro[L] != null ? n0.format(paro[L]!) : "—", l: "parados registrados" },
    { b: B.poblacion, v: pop ? n0.format(pop) : "—", l: "habitantes" },
    { b: B.clima, v: k ? `${n1.format(k.d35b)} días` : "—", l: "a 35 °C o más al año" },
    { b: B.comparar, v: tw ? R.munis[tw.code][0] : "—", l: "su municipio gemelo" },
  ];
  const today = dateEs.format(new Date());

  return (
    <div className="space-y-14">
      <section className="dv-glow dv-pagehead pb-2 pt-12 text-center" aria-labelledby="hero-t">
        <p className="dv-eyebrow">Modo explorador · {n0.format(total)} municipios</p>
        <h1 id="hero-t" className="dv-display mt-3 text-[3rem] leading-[.95] sm:text-7xl">Explorar <span className="dv-grad dv-grad-anim">todo</span></h1>
        <p className="dv-one mx-auto mt-4">Una búsqueda, una ficha: vivienda, precios, trabajo, población y clima.</p>
        <div id="buscar" className="mx-auto mt-6 flex max-w-xl justify-center text-left"><MuniSearch current="" path="/municipio" label="Tu municipio" /></div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <MyPlaceLink className="dv-chip no-underline" />
          {quick.map((c) => <Link key={c} href={muniHref(c, R.munis[c][0])} className="dv-chip no-underline">{R.munis[c][0]}</Link>)}
        </div>
      </section>

      <section aria-labelledby="mov-t">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="mov-t" className="dv-h2 flex items-center gap-2.5"><span className="dv-anim" style={{ "--c": "#f43f5e" } as React.CSSProperties} aria-hidden="true">▶</span>En movimiento</h2>
          <Link href="/explorar" className="text-sm font-semibold text-accent no-underline">Todas las animadas →</Link>
        </div>
        <p className="mt-1 text-[15px] text-muted">Datos oficiales que se mueven solos. Toca uno para verlo en grande.</p>
        <div className="mt-4"><LiveRail /></div>
      </section>

      <section aria-labelledby="hoy-t">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="hoy-t" className="dv-h2">Hoy en los datos</h2>
          <p className="text-sm capitalize-first text-muted">{today} · último dato publicado</p>
        </div>
        <ul className="dv-stagger dv-cards mt-5">
          {hoy.map((c) => (
            <li key={c.id}>
              <Link href={c.href} className="card dv-kpi dv-lift dv-topline flex h-full flex-col p-5 text-text no-underline" style={{ "--c": c.color } as React.CSSProperties}>
                <span className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-muted"><i aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: c.color }} />{c.topic}</span>
                <span className="font-display mt-2 text-[17px] font-bold leading-snug">{c.title}</span>
                <span className="dv-bignum mt-2 text-5xl"><span data-count="">{c.value}</span>{c.unit ? <small className="ml-1 text-base font-semibold text-muted">{c.unit}</small> : null}</span>
                {c.badge ? <span className={`mt-2 inline-flex w-fit rounded-full bg-surface-2 px-2.5 py-0.5 text-[13px] font-bold ${c.badge.good === null ? "text-muted" : c.badge.good ? "text-ok" : "text-danger"}`}>{c.badge.tone === "up" ? "▲" : c.badge.tone === "down" ? "▼" : "="} {c.badge.text}</span> : null}
                {c.viz ? <span className="mt-3 block"><Spark v={c.viz.v} kind={c.viz.kind} color={c.color} /></span> : null}
                <span className="mt-3 text-[13.5px] text-muted">{c.caption}</span>
                <span className="mt-auto flex items-center justify-between pt-3 text-[12px] text-faint"><span>{c.source}</span><span className="dv-go font-bold text-accent">Abrir <span aria-hidden="true">→</span></span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ficha-t">
        <h2 id="ficha-t" className="dv-h2">Lo que verás en tu ficha</h2>
        <p className="mt-1 text-[15px] text-muted">Ejemplo real: <Link href={ex} className="font-semibold text-accent">{name} →</Link></p>
        <ul className="dv-reveal dv-cards-sm mt-5">
          {preview.map((p) => (
            <li key={p.b.id}>
              <Link href={p.b.id === "resumen" ? ex : `${ex}/${p.b.id}`} className="card dv-kpi dv-lift dv-topline block h-full p-4 text-text no-underline" style={{ "--c": p.b.color } as React.CSSProperties}>
                <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-muted"><span aria-hidden="true">{p.b.icon}</span>{p.b.title}</span>
                <span className="dv-bignum mt-1 block text-2xl sm:text-3xl" data-count="">{p.v}</span>
                <span className="text-[13px] text-muted">{p.l}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Más allá de tu municipio" className="dv-reveal grid gap-4 md:grid-cols-2">
        <Link href="/explorar" className="dv-hub" style={{ "--c": "#14b8a6" } as React.CSSProperties}>
          <span aria-hidden="true" className="text-3xl">🗺️</span>
          <span className="font-display text-2xl font-bold">Explorar España</span>
          <span className="text-[14.5px] text-muted">{EXPLORAR.filter((e) => e.anim).length} gráficas animadas · {EXPLORAR.slice(0, 5).map((e) => e.title).join(" · ")}…</span>
        </Link>
        <Link href="/comparar" className="dv-hub" style={{ "--c": "#0ea5e9" } as React.CSSProperties}>
          <span aria-hidden="true" className="text-3xl">⚖️</span>
          <span className="font-display text-2xl font-bold">Comparar</span>
          <span className="text-[14.5px] text-muted">{COMPARAR.map((e) => e.title).join(" · ")}</span>
        </Link>
      </section>

      <p className="text-center text-[13px] text-muted">
        📊 Fuentes: INE · MITECO · MIVAU · SEPE · Banco de España · Eurostat · Open-Meteo/ERA5 · <Link href="/metodologia" className="font-semibold text-accent">Metodología</Link> · Elaboración propia con datos extraídos del sitio web del INE: <a href="https://www.ine.es" className="underline text-accent" rel="noopener noreferrer">www.ine.es</a>
      </p>
    </div>
  );
}
