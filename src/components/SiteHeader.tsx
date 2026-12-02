import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/piramide", label: "Pirámide" },
  { href: "/mapa", label: "Mapa" },
  { href: "/duelo", label: "Duelo" },
  { href: "/tu-vida", label: "Tu vida" },
  { href: "/inflacion", label: "Mi inflación" },
  { href: "/alquiler", label: "Alquiler" },
  { href: "/panel", label: "Panel CCAA" },
  { href: "/alertas", label: "Alertas" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75 sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-display flex items-center gap-2 text-xl font-bold tracking-tight text-text no-underline">
          <span aria-hidden="true" className="inline-block h-6 w-6 rounded-md" style={{ background: "conic-gradient(from 210deg, var(--accent), var(--series-b), var(--viz-warm), var(--accent))" }} />
          DatoVivo
        </Link>
        <nav aria-label="Principal" className="order-3 -mx-4 w-[calc(100%+2rem)] overflow-x-auto px-4 lg:order-2 lg:mx-0 lg:w-auto lg:px-0">
          <ul className="flex gap-1 whitespace-nowrap text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block rounded-full px-3 py-2 text-text hover:bg-surface-2">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="order-2 lg:order-3"><ThemeToggle /></div>
      </div>
    </header>
  );
}
