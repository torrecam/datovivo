import Link from "next/link";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

export const NAV_GROUPS = [
  {
    label: "Explorar",
    items: [
      { href: "/piramide", label: "Pirámide" },
      { href: "/mapa", label: "Mapa" },
      { href: "/cara-a-cara", label: "Cara a cara" },
      { href: "/tu-vida", label: "Tu vida" },
    ],
  },
  {
    label: "Herramientas",
    items: [
      { href: "/inflacion", label: "Mi inflación" },
      { href: "/alquiler", label: "Alquiler" },
      { href: "/panel", label: "Panel CCAA" },
      { href: "/alertas", label: "Alertas" },
    ],
  },
];

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75 sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5">
        <Link href="/" className="font-display flex items-center gap-2 text-xl font-bold tracking-tight text-text no-underline">
          <span aria-hidden="true" className="inline-block h-6 w-6 rounded-md" style={{ background: "conic-gradient(from 210deg, var(--accent), var(--series-b), var(--viz-warm), var(--accent))" }} />
          DatoVivo
        </Link>
        <nav aria-label="Principal" className="dv-navscroll order-3 -mx-4 w-[calc(100%+2rem)] overflow-x-auto px-4 lg:order-2 lg:mx-0 lg:w-auto lg:px-0">
          <NavLinks groups={NAV_GROUPS} />
        </nav>
        <div className="order-2 lg:order-3"><ThemeToggle /></div>
      </div>
    </header>
  );
}
