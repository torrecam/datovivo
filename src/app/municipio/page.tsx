import type { Metadata } from "next";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { getRadar, validMuni } from "@/lib/cruces/data";
import { provinciaNames } from "@/lib/catalog";
import { muniHref } from "@/lib/place";
import { PageHeader } from "@/components/PageHeader";
import { MuniSearch } from "@/components/cruces/MuniSearch";
import { MyPlaceLink } from "@/components/cruces/MyPlaceLink";

export const metadata: Metadata = {
  title: "Ficha de tu municipio: casa, bolsillo, trabajo, gente y clima",
  description: "Busca cualquiera de los más de 8.000 municipios y mira en una pantalla su alquiler, renta, paro, gasolina de hoy, calor, población mayor y su municipio gemelo.",
  alternates: { canonical: "/municipio" },
};

export default async function MunicipioIndex({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const R = getRadar();
  const m = validMuni((await searchParams).m, R.munis);
  if (m) permanentRedirect(muniHref(m, R.munis[m][0])); // compatibilidad con /radar?m= y con el buscador
  const big = Object.entries(R.munis).sort((a, b) => (b[1][2] ?? 0) - (a[1][2] ?? 0)).slice(0, 16);
  return (
    <div className="dv-glow -mx-4 -mt-8 px-4 pt-8">
      <PageHeader href="/municipio" title="Tu municipio," highlight="en una pantalla" lead={`Elige uno de los ${new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(Object.keys(R.munis).length)} municipios: casa, bolsillo, trabajo, gente y clima.`}>
        <div className="flex flex-wrap items-end gap-4"><MuniSearch current="" path="/municipio" label="Busca tu municipio" /><MyPlaceLink /></div>
      </PageHeader>
      <section aria-labelledby="pop-t" className="mt-8">
        <h2 id="pop-t" className="font-display text-lg font-bold">Los más poblados</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {big.map(([c, r]) => <li key={c}><Link href={muniHref(c, r[0])} className="dv-chip inline-block no-underline">{r[0]} <span className="text-faint">· {provinciaNames[r[1]]}</span></Link></li>)}
        </ul>
      </section>
      <p className="mt-8 text-sm text-muted">Tu elección se recuerda solo en este navegador (localStorage) para que las demás vistas la usen. No guardamos nada tuyo en el servidor.</p>
    </div>
  );
}
