"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/site";
import { getPlace, muniHref, PLACE_EVENT, type Place } from "@/lib/place";

const ico = "h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text no-underline hover:bg-surface-2";
/** Sin desplegables ni hamburguesa. La píldora lleva a la ficha guardada en este navegador (o al buscador). */
export function SiteNav() {
  const path = usePathname();
  const [place, setP] = useState<Place | null>(null);
  useEffect(() => { const f = () => setP(getPlace()); f(); window.addEventListener(PLACE_EVENT, f); window.addEventListener("storage", f); return () => { window.removeEventListener(PLACE_EVENT, f); window.removeEventListener("storage", f); }; }, []);
  const on = (h: string) => path === h || path.startsWith(h + "/");
  const pillHref = place ? muniHref(place.m, place.n) : "/municipio";
  const pillOn = path.startsWith("/municipio");
  return (
    <>
      <nav aria-label="Principal" className="hidden md:block">
        <ul className="flex items-center gap-1 text-[15px]">
          {NAV.map((n) => (
            <li key={n.href}><Link href={n.href} aria-current={on(n.href) ? "page" : undefined}
              className={`block rounded-full px-3.5 py-2 font-semibold no-underline ${on(n.href) ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-2 hover:text-text"}`}
              style={on(n.href) ? { boxShadow: `inset 0 -2px 0 ${n.color}` } : undefined}>{n.title}</Link></li>
          ))}
        </ul>
      </nav>
      <Link href="/alertas" aria-label="Alertas por email" title="Alertas por email" aria-current={on("/alertas") ? "page" : undefined} className={`${ico} hidden md:inline-flex`}><span aria-hidden="true">🔔</span></Link>
      <Link href="/municipio" aria-label="Buscar municipio" title="Buscar municipio" className={`${ico} inline-flex md:hidden`}><span aria-hidden="true">⌕</span></Link>
      <Link href={pillHref} aria-current={pillOn ? "page" : undefined}
        className={`inline-flex h-10 max-w-[min(13rem,42vw)] min-w-0 items-center gap-2 rounded-full border-2 px-3.5 text-sm font-bold no-underline ${pillOn ? "border-accent bg-accent-soft text-text" : "border-accent text-text hover:bg-accent-soft"}`}>
        <i aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
        <span className="truncate">{place ? place.n : "Tu municipio"}</span>
      </Link>
    </>
  );
}
