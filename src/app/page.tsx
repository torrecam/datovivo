import Link from "next/link";
import { Pyramid } from "@/components/viz/Pyramid";
import { QuickStart } from "@/components/viz/QuickStart";
import { nameMap } from "@/components/viz/indicators";
import { getProvincial, getPyramid } from "@/lib/viz/data";
import { SECTIONS, type SiteItem } from "@/lib/site";

function Card({ i, color }: { i: SiteItem; color: string }) {
  return (
    <Link href={i.href} className="card group flex h-full flex-col p-5 no-underline transition hover:border-accent" style={{ boxShadow: `inset 0 3px 0 ${color}` }}>
      <span className="flex items-center gap-2">
        <b className="font-display text-lg tracking-tight text-text">{i.title}</b>
        {i.isNew ? <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--on-accent)]">nuevo</span> : null}
      </span>
      <span className="mt-2 flex-1 text-[15px] text-muted">{i.desc}</span>
      <span className="mt-3 font-semibold text-accent">{i.cta} <span aria-hidden="true" className="inline-block transition group-hover:translate-x-0.5">→</span></span>
    </Link>
  );
}

export const revalidate = 86400;

export default async function Home() {
  const [pyr, prov] = await Promise.all([getPyramid(), getProvincial()]);
  const names = nameMap(prov);
  const provinces = prov.provinces.filter((p) => p.code !== "00").map((p) => ({ code: p.code, name: names[p.code] }));
  const hero = { ...pyr, years: pyr.years.filter((y) => y <= pyr.obsLast) };
  hero.men = pyr.men.slice(0, hero.years.length);
  hero.women = pyr.women.slice(0, hero.years.length);
  const nViews = SECTIONS.reduce((n, s) => n + s.items.length, 0) - 1;

  return (
    <div className="space-y-12">
      <section className="dv-glow -mx-4 -mt-8 px-4 pt-8" aria-labelledby="hero-t">
        <div className="grid items-start gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:pt-6">
            <p className="dv-eyebrow">Estadística oficial, sin pelearte con tablas</p>
            <h1 id="hero-t" className="dv-display mt-3 text-4xl sm:text-6xl">
              {hero.years[0]} → {pyr.obsLast}: <span className="dv-grad">así ha envejecido España</span>
            </h1>
            <p className="mt-4 text-lg text-muted">
              DatoVivo cruza estadísticas oficiales que se publican por separado (INE, Ministerio de Vivienda, Banco de España, SEPE y Eurostat), las adapta a tu caso y te avisa cuando cambian.
              {` ${nViews} vistas`} en cuatro temas, sin registro y sin fines comerciales.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/tu-vida" className="btn-primary no-underline">Ver mi vida en datos</Link>
              <Link href="#temas" className="btn-ghost no-underline">Todas las vistas</Link>
            </div>
            <p className="mt-4 text-xs text-faint">Pirámide: INE, Estadística Continua de Población, a 1 de enero de cada año. Ningún organismo citado participa ni patrocina esta web.</p>
          </div>
          <div className="card p-4 sm:p-5"><Pyramid data={hero} variant="hero" projUntil={pyr.years[pyr.years.length - 1]} /></div>
        </div>
      </section>

      <QuickStart provinces={provinces} />

      <section id="temas" aria-labelledby="temas-t" className="scroll-mt-20">
        <h2 id="temas-t" className="font-display text-3xl font-bold tracking-tight">Qué puedes hacer</h2>
        <p className="mt-1 text-muted">Organizado por temas. Cada vista enlaza a la tabla oficial e indica cuándo se actualizó.</p>
        <div className="mt-6 space-y-8">
          {SECTIONS.filter((s) => s.items.length > 1).map((s) => (
            <div key={s.id} className="grid gap-4 lg:grid-cols-[14rem_1fr]">
              <div>
                <h3 className="font-display flex items-center gap-2 text-xl font-bold tracking-tight"><i aria-hidden="true" className="inline-block h-3 w-3 rounded-full" style={{ background: s.color }} />{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.tagline}</p>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {s.items.map((i) => <li key={i.href}><Card i={i} color={s.color} /></li>)}
              </ul>
            </div>
          ))}
          <ul className="grid gap-4 sm:grid-cols-3">
            {SECTIONS.filter((s) => s.items.length === 1).map((s) => (
              <li key={s.id}>
                <h3 className="font-display mb-2 flex items-center gap-2 text-xl font-bold tracking-tight"><i aria-hidden="true" className="inline-block h-3 w-3 rounded-full" style={{ background: s.color }} />{s.title}</h3>
                <Card i={s.items[0]} color={s.color} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="como" className="grid gap-4 sm:grid-cols-3">
        <h2 id="como" className="sr-only">Cómo funciona</h2>
        {[
          ["Datos oficiales", "Del INE y de otros organismos públicos, consultados en directo y renovados cada día. Cada vista cita la tabla y su fecha."],
          ["Tus datos no salen de aquí", "Los cálculos personales se hacen en tu navegador. Solo las alertas guardan tu email, con doble confirmación."],
          ["Explicado y comparable", "Cada cifra con su contexto: frente a España, frente a otra provincia o frente a tu propio pasado."],
        ].map(([t, d]) => (
          <div key={t} className="card p-5"><b className="font-display text-[17px]">{t}</b><p className="mt-1 text-sm text-muted">{d}</p></div>
        ))}
      </section>

      <p className="text-center text-sm text-muted">
        <Link href="/metodologia" className="font-semibold text-accent">Metodología y fuentes</Link> · Elaboración propia con datos extraídos del sitio web del INE: www.ine.es.
      </p>
    </div>
  );
}
