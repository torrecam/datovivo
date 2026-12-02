"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SiteSection } from "@/lib/site";
import { getPlace, muniHref, PLACE_EVENT, type Place } from "@/lib/place";

/** Menú por temas: en escritorio, un desplegable por tema; en móvil, un panel con todos los temas. Teclado: Tab, Intro y Escape. */
export function SiteNav({ sections: base }: { sections: SiteSection[] }) {
  const path = usePathname();
  const [place, setPlaceState] = useState<Place | null>(null);
  useEffect(() => { const f = () => setPlaceState(getPlace()); f(); window.addEventListener(PLACE_EVENT, f); window.addEventListener("storage", f); return () => { window.removeEventListener(PLACE_EVENT, f); window.removeEventListener("storage", f); }; }, []);
  // «Mi sitio» recuerda el municipio elegido (solo en este navegador)
  const sections = place ? base.map((s) => ({ ...s, items: s.items.map((i) => i.href === "/municipio" ? { ...i, href: muniHref(place.m, place.n), title: `Ficha de ${place.n}`, desc: "Tu municipio guardado en este navegador." } : i) })) : base;
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const isOn = (href: string) => path === href || path.startsWith(href + "/") || (href.startsWith("/municipio") && path.startsWith("/municipio"));
  useEffect(() => { setOpen(null); setMobile(false); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setMobile(false); } };
    const onClick = (e: MouseEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("keydown", onKey); document.addEventListener("mousedown", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onClick); };
  }, []);
  const main = sections.filter((s) => s.id !== "alertas");
  const alert = sections.find((s) => s.id === "alertas")?.items[0];

  return (
    <div ref={root} className="flex items-center gap-1">
      <nav aria-label="Principal" className="hidden lg:block">
        <ul className="flex items-center gap-1 text-sm">
          {main.map((s) => {
            const on = s.items.some((i) => isOn(i.href));
            const single = s.items.length === 1 ? s.items[0] : null;
            return (
              <li key={s.id} className="relative">
                {single ? (
                  <Link href={single.href} aria-current={on ? "page" : undefined}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-2 no-underline ${on ? "bg-text font-semibold text-bg" : "text-text hover:bg-surface-2"}`}><i aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.title}</Link>
                ) : (
                  <>
                    <button type="button" aria-expanded={open === s.id} aria-controls={`menu-${s.id}`}
                      onClick={() => setOpen(open === s.id ? null : s.id)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-2 ${on ? "bg-text font-semibold text-bg" : "text-text hover:bg-surface-2"}`}>
                      <i aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: s.color }} /><span aria-hidden="true">{s.icon}</span>{s.title}<span aria-hidden="true" className="text-[10px] opacity-70">▾</span>
                    </button>
                    {open === s.id ? (
                      <div id={`menu-${s.id}`} className="absolute left-0 top-full z-50 mt-2 w-80 rounded-2xl border border-border bg-surface p-2 shadow-2xl">
                        <p className="px-3 pb-1 pt-2 text-[12px] text-muted">{s.tagline}</p>
                        <ul>
                          {s.items.map((i) => (
                            <li key={i.href}>
                              <Link href={i.href} aria-current={isOn(i.href) ? "page" : undefined}
                                className={`block rounded-xl px-3 py-2.5 no-underline hover:bg-surface-2 ${isOn(i.href) ? "bg-surface-2" : ""}`}>
                                <b className="font-display block text-[15px] text-text"><span aria-hidden="true" className="mr-1.5">{i.icon}</span>{i.title}{i.isNew ? <span className="dv-new ml-2 font-sans">nuevo</span> : null}</b>
                                <span className="text-[13px] leading-snug text-muted">{i.desc}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      {alert ? (
        <Link href={alert.href} aria-current={isOn(alert.href) ? "page" : undefined}
          className={`hidden rounded-full border px-3 py-1.5 text-sm font-semibold no-underline sm:inline-block ${isOn(alert.href) ? "border-text bg-text text-bg" : "border-accent text-accent hover:bg-accent-soft"}`}>
          🔔 Alertas
        </Link>
      ) : null}
      <button type="button" className="rounded-full border border-border px-3 py-1.5 text-sm font-semibold lg:hidden" aria-expanded={mobile} aria-controls="menu-movil" onClick={() => setMobile(!mobile)}>
        {mobile ? "✕ Cerrar" : "☰ Menú"}
      </button>
      {mobile ? (
        <nav id="menu-movil" aria-label="Principal" className="fixed inset-x-0 top-[57px] z-50 max-h-[calc(100dvh-57px)] overflow-y-auto border-b border-border bg-surface px-4 pb-6 pt-2 shadow-2xl lg:hidden">
          {sections.map((s) => (
            <section key={s.id} className="border-b border-border py-3 last:border-0">
              <h2 className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-muted"><i aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.icon} {s.title}</h2>
              <ul className="mt-1">
                {s.items.map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} aria-current={isOn(i.href) ? "page" : undefined}
                      className={`block rounded-xl px-2 py-2.5 no-underline ${isOn(i.href) ? "bg-surface-2" : ""}`}>
                      <b className="font-display block text-[17px] text-text"><span aria-hidden="true" className="mr-1.5">{i.icon}</span>{i.title}{i.isNew ? <span className="dv-new ml-2 font-sans">nuevo</span> : null}</b>
                      <span className="text-[13px] text-muted">{i.desc}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
