import Link from "next/link";
import { notFound } from "next/navigation";
import { monthLabel } from "@/lib/cruces/format";
import { muniHref } from "@/lib/place";
import { BLOCKS } from "@/lib/site";
import { loadFicha, n0, n3, parseSlug } from "@/lib/ficha-ctx";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { RememberPlace } from "@/components/cruces/RememberPlace";
import { CrossSource } from "@/components/cruces/CrossSource";
import { ShareButton } from "@/components/viz/ShareButton";
import { FichaTabs } from "@/components/ficha/FichaTabs";

export const revalidate = 1800;
export const dynamicParams = true;
export async function generateStaticParams() { return []; } // cada ficha se genera al primer acceso y se cachea (ISR)

/** Marco común de la ficha (v7): cabecera del municipio + barra de pestañas fija; cada pestaña es una pantalla con su ruta. */
export default async function FichaLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = parseSlug(slug); if (!p) notFound();
  const f = await loadFicha(p.code);
  const { R, V, K, F, tas, eur, eu, e, t } = f; const L = f.L;
  const base = muniHref(p.code, p.name);
  return (
    <div className="dv-mesh -mx-4 -mt-8 px-4 pt-8">
      <RememberPlace m={p.code} n={p.name} />
      <header>
        <nav aria-label="Estás en" className="dv-eyebrow flex flex-wrap items-center gap-2">
          <Link href="/" className="text-accent no-underline hover:underline">Inicio</Link><span aria-hidden="true">/</span>
          <Link href="/municipio" className="text-muted no-underline hover:underline">Ficha</Link><span aria-hidden="true">/</span>
          <span className="text-muted">{f.provName}</span>
        </nav>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
          <div className="min-w-0">
            <h1 className="dv-display dv-title text-[2.6rem] sm:text-7xl">{p.name}</h1>
            <p className="mt-2 flex flex-wrap gap-2 text-[14.5px] text-muted">
              <span className="dv-tag">📍 {f.provName}</span>
              <span className="dv-tag">👥 {f.pop ? `${n0.format(f.pop)} hab.` : "sin padrón"}</span>
            </p>
          </div>
          <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
            <div className="min-w-0 basis-full sm:w-72 sm:basis-auto"><MuniSearch current={p.name} path="/municipio" keepTab label="Cambiar de municipio" /></div>
            <ShareButton title={`${p.name} en datos · Powstats`} label="Compartir" className="dv-chip dv-chip-lg" />
            <Link href="/alertas" className="dv-chip dv-chip-lg no-underline">🔔 Avísame</Link>
          </div>
        </div>
      </header>

      <FichaTabs base={base} items={BLOCKS.map(({ id, title, icon, color }) => ({ id, title, icon, color }))} />

      <div className="min-h-[50vh] pt-6">
        {children}
      </div>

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
        notes={["Cada pestaña explica su cálculo en «Cómo se calcula». Las cifras de provincia (edad, clima) y de región (Europa) se aplican al municipio como contexto: no son datos municipales."]} />
    </div>
  );
}
