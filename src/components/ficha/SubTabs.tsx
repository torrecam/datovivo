"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Subpestañas de un bloque (p. ej. Vivienda: Resumen · Alquilar · Comprar…), cada una con su ruta. */
export function SubTabs({ base, block, label, tabs, color }: { base: string; block: string; label: string; tabs: { v: string; label: string }[]; color: string }) {
  const path = usePathname();
  const cur = new RegExp(`/${block}/([a-z]+)$`).exec(path)?.[1] ?? null;
  return (
    <nav aria-label={`${label}: vistas`} className="dv-seg" style={{ "--c": color } as React.CSSProperties}>
      <Link href={`${base}/${block}`} scroll={false} aria-current={cur == null ? "page" : undefined}>Resumen</Link>
      {tabs.map((t) => <Link key={t.v} href={`${base}/${block}/${t.v}`} scroll={false} aria-current={cur === t.v ? "page" : undefined}>{t.label}</Link>)}
    </nav>
  );
}
