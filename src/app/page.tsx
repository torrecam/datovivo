import Link from "next/link";
import { getRadar } from "@/lib/cruces/data";
import { cheapest, getCarburantes } from "@/lib/cruces/fuel";
import { getCalor } from "@/lib/cruces/calor";
import { viviendaOf } from "@/lib/cruces/ficha";
import { monthShort } from "@/lib/cruces/format";
import { muniHref } from "@/lib/place";
import { SECTIONS } from "@/lib/site";
import { Kpi } from "@/components/ui";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { MyPlaceLink } from "@/components/cruces/MyPlaceLink";

export const revalidate = 1800;
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });

export default async function Home() {
  const R = getRadar(); const code = "26089"; const [name, prov, , paro] = R.munis[code];
  const L = R.months.length - 1; const v = viviendaOf(code); const k = getCalor().prov[prov];
  const fuel = cheapest(await getCarburantes(), code, "g", 1);
  const yoy = paro[L] != null && paro[L - 12] ? (paro[L]! / paro[L - 12]! - 1) * 100 : null;
  const quick = ["28079", "08019", "41091", "46250", "26089", "50297"].filter((c) => R.munis[c]);
  const themes = SECTIONS.filter((s) => s.id !== "alertas");

  return (
    <div className="space-y-12">
      <section className="dv-glow -mx-4 -mt-8 px-4 pb-2 pt-10 text-center" aria-labelledby="hero-t">
        <h1 id="hero-t" className="dv-display text-4xl sm:text-7xl">Tu municipio, <span className="dv-grad">en datos vivos</span></h1>
        <p className="dv-one mx-auto mt-4">Escribe dónde vives: casa, bolsillo, trabajo, gente y clima, con datos oficiales.</p>
        <div className="mx-auto mt-6 flex max-w-xl justify-center text-left"><MuniSearch current="" path="/municipio" label="¿Dónde vives?" /></div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <MyPlaceLink className="dv-chip no-underline" />
          {quick.map((c) => <Link key={c} href={muniHref(c, R.munis[c][0])} className="dv-chip no-underline">{R.munis[c][0]}</Link>)}
        </div>
      </section>

      <section aria-labelledby="ej-t">
        <p id="ej-t" className="text-[15px] text-muted">Así es una ficha · ejemplo: <b className="text-text">{name}</b> <Link href={muniHref(code, name)} className="font-semibold text-accent">abrir →</Link></p>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kpi icon="🏠" label="Alquiler mediano" value={v ? n0.format(v[3]) : "—"} unit="€/mes" hint={v ? `${n1.format((v[3] / (v[8] / 12)) * 100)} % de los ingresos de un hogar` : undefined} href={muniHref(code, name) + "#casa"} size="md" />
          <Kpi icon="💼" label={`Paro registrado · ${monthShort(R.months[L])}`} value={paro[L] != null ? n0.format(paro[L]!) : "—"} size="md" href={muniHref(code, name) + "#trabajo"}
            delta={yoy != null ? { text: `${n1.format(Math.abs(yoy))} % en un año`, dir: yoy > 0 ? "up" : "down", good: yoy < 0 } : null} />
          <Kpi icon="⛽" label="50 L de gasóleo hoy" value={fuel.items[0] ? n2.format(fuel.items[0].v * 50) : "—"} unit="€" hint={fuel.items[0] ? `en la más barata (${fuel.items[0].r})` : undefined} size="md" href="/deposito" />
          <Kpi icon="🌡️" label="Días de 35 °C al año" value={k ? n1.format(k.d35b) : "—"} hint={k ? `antes ${n1.format(k.d35a)} (1961-1990)` : undefined} size="md" href="/calor" />
        </div>
      </section>

      <section aria-labelledby="temas-t">
        <h2 id="temas-t" className="font-display text-3xl font-bold tracking-tight">¿Qué quieres saber?</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {themes.map((s) => (
            <li key={s.id} className="card p-4" style={{ boxShadow: `inset 0 4px 0 ${s.color}` }}>
              <h3 className="font-display text-lg font-bold"><span aria-hidden="true">{s.icon}</span> {s.title}</h3>
              <ul className="mt-2">
                {s.items.map((i) => (
                  <li key={i.href} className="border-t border-border">
                    <Link href={i.href} className="flex items-center justify-between gap-2 py-2 text-[14.5px] text-text no-underline hover:text-accent">
                      <span>{i.nav}</span>{i.isNew ? <span className="dv-new">nuevo</span> : <span aria-hidden="true" className="text-faint">→</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="como" className="grid gap-3 sm:grid-cols-3">
        <h2 id="como" className="sr-only">Cómo funciona</h2>
        {[["🏛️", "Datos oficiales", "INE, ministerios, Banco de España, SEPE, Eurostat y Copernicus, con su fecha."], ["🔒", "Nada tuyo en el servidor", "Tu municipio se recuerda solo en tu navegador. Sin registro ni rastreo."], ["🔔", "Te avisamos", "Alertas por email cuando sale un dato nuevo."]].map(([i, t, d]) => (
          <div key={t} className="card flex gap-3 p-4"><span aria-hidden="true" className="text-2xl">{i}</span><span><b className="font-display text-[16px]">{t}</b><span className="mt-0.5 block text-[13.5px] text-muted">{d}</span></span></div>
        ))}
      </section>

      <p className="text-center text-[13px] text-muted">
        📊 <Link href="/metodologia" className="font-semibold text-accent">Metodología y fuentes</Link> · Elaboración propia con datos extraídos del sitio web del INE: <a href="https://www.ine.es" className="underline text-accent" rel="noopener noreferrer">www.ine.es</a>
      </p>
    </div>
  );
}
