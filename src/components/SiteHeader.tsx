import Link from "next/link";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./ThemeToggle";

/** Cabecera mínima: Explorar España · Comparar · 🔔 · píldora del municipio guardado · tema. En móvil: ⌕, píldora y tema. */
export function SiteHeader() {
  return (
    <header className="dv-glass sticky top-0 z-40">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
        <Link href="/" className="font-display mr-auto flex items-center gap-2 text-xl font-bold tracking-tight text-text no-underline">
          <span aria-hidden="true" className="dv-logo inline-block h-7 w-7 rounded-lg" style={{ background: "conic-gradient(from 210deg, var(--accent), var(--series-b), var(--viz-warm), var(--accent))" }} />
          DatoVivo
        </Link>
        <SiteNav />
        <ThemeToggle />
      </div>
    </header>
  );
}
