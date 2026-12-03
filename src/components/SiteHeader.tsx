import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./ThemeToggle";

/** Cabecera a todo el ancho: wordmark Powstats · Explorar España · Comparar · 🔔 · píldora del municipio · tema. */
export function SiteHeader() {
  return (
    <header className="dv-glass sticky top-0 z-40">
      <div className="dv-shell flex h-14 min-w-0 items-center gap-2">
        <Link href="/" className="mr-auto flex min-w-0 items-center no-underline" aria-label="Powstats, inicio">
          <BrandMark />
        </Link>
        <SiteNav />
        <ThemeToggle />
      </div>
    </header>
  );
}
