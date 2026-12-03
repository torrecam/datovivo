import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./ThemeToggle";

/** Cabecera mínima: wordmark Powstats · Explorar España · Comparar · 🔔 · píldora del municipio guardado · tema. */
export function SiteHeader() {
  return (
    <header className="dv-glass sticky top-0 z-40">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
        <Link href="/" className="mr-auto flex items-center no-underline" aria-label="Powstats, inicio">
          <BrandMark />
        </Link>
        <SiteNav />
        <ThemeToggle />
      </div>
    </header>
  );
}
