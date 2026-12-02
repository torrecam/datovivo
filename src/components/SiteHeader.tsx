import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/inflacion", label: "Mi inflación" },
  { href: "/alquiler", label: "Alquiler" },
  { href: "/panel", label: "Panel CCAA" },
  { href: "/alertas", label: "Alertas" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75 sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-text no-underline">
          <span aria-hidden="true" className="inline-block h-6 w-6 rounded-md bg-accent" />
          DatoVivo
        </Link>
        <nav aria-label="Principal" className="order-3 w-full sm:order-2 sm:w-auto">
          <ul className="flex flex-wrap gap-1 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block rounded-full px-3 py-2 text-text hover:bg-surface-2">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="order-2 sm:order-3"><ThemeToggle /></div>
      </div>
    </header>
  );
}
