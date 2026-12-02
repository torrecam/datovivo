import type { Metadata } from "next";
import Link from "next/link";
import { getRadar } from "@/lib/cruces/data";
import { provinciaNames } from "@/lib/catalog";
import { muniHref } from "@/lib/place";
import { fichaPath, VISTAS, BLOCKS } from "@/lib/site";
import { PageHeader } from "@/components/PageHeader";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { MyPlaceLink } from "@/components/cruces/MyPlaceLink";
import { ForwardToPlace } from "@/components/cruces/ForwardToPlace";

export const metadata: Metadata = {
  title: "Busca tu municipio: su ficha con vivienda, precios, trabajo, población y clima",
  description: "Elige cualquiera de los más de 8.000 municipios y mira en una ficha su alquiler, renta, paro, gasolina de hoy, calor, población mayor y su municipio gemelo.",
  alternates: { canonical: "/municipio" },
};

export default async function MunicipioIndex({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const R = getRadar();
  const raw = (await searchParams).v; const sub = fichaPath(raw); const v = sub ? (raw as string) : null;
  const tab = v ? VISTAS.find((x) => x.v === v) ?? null : null; const block = sub ? BLOCKS.find((b) => b.id === sub.split("/")[0])! : null;
  const big = Object.entries(R.munis).sort((a, b) => (b[1][2] ?? 0) - (a[1][2] ?? 0)).slice(0, 16);
  const suf = sub ? `/${sub}` : "";
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      {v ? <ForwardToPlace vista={v} /> : null}
      <PageHeader href="/municipio" title={block ? `${block.icon} ${tab ? tab.label : block.title}:` : "Tu municipio,"} highlight={block ? "elige tu municipio" : "en una ficha"}
        lead={block ? `Se abre en la ficha, en la pestaña ${block.title}.` : `${new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(Object.keys(R.munis).length)} municipios: vivienda, precios, trabajo, población y clima.`}>
        <div className="flex flex-wrap items-end gap-4"><MuniSearch current="" path="/municipio" vista={sub ?? undefined} label="Busca tu municipio" /><MyPlaceLink /></div>
      </PageHeader>
      <section aria-labelledby="pop-t" className="mt-8">
        <h2 id="pop-t" className="font-display text-lg font-bold">Los más poblados</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {big.map(([c, r]) => <li key={c}><Link href={muniHref(c, r[0]) + suf} className="dv-chip inline-block no-underline">{r[0]} <span className="text-faint">· {provinciaNames[r[1]]}</span></Link></li>)}
        </ul>
      </section>
      <p className="mt-8 text-sm text-muted">🔒 Tu municipio se recuerda solo en este navegador (localStorage). No guardamos nada tuyo en el servidor.</p>
    </div>
  );
}
