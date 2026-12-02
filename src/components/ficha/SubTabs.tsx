"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Subpestañas de un bloque (p. ej. Vivienda: Resumen · Alquilar · Comprar…), cada una con su ruta. */
export function SubTabs({ base, block, label, tabs, color }: { base: string; block: string; label: string; tabs: { v: string; label: string }[]; color: string }) {
  const path = usePathname();
  const cur = new RegExp(`/${block}/([a-z]+)$`).exec(path)?.[1] ?? null;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { // en móvil la barra se desplaza en horizontal: deja visible la subpestaña activa
    const nav = ref.current, a = nav?.querySelector<HTMLElement>('[aria-current="page"]'); if (!nav || !a) return;
    if (a.offsetLeft + a.offsetWidth > nav.clientWidth + nav.scrollLeft || a.offsetLeft < nav.scrollLeft) nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
  }, [cur]);
  return (
    <nav ref={ref} aria-label={`${label}: vistas`} className="dv-seg relative" style={{ "--c": color } as React.CSSProperties}>
      <Link href={`${base}/${block}`} scroll={false} aria-current={cur == null ? "page" : undefined}>Resumen</Link>
      {tabs.map((t) => <Link key={t.v} href={`${base}/${block}/${t.v}`} scroll={false} aria-current={cur === t.v ? "page" : undefined}>{t.label}</Link>)}
    </nav>
  );
}
