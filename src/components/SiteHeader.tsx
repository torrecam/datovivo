import Link from "next/link";
import { SECTIONS } from "@/lib/site";
import { SiteNav } from "./SiteNav";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="font-display flex items-center gap-2 text-xl font-bold tracking-tight text-text no-underline">
          <span aria-hidden="true" className="inline-block h-6 w-6 rounded-md" style={{ background: "conic-gradient(from 210deg, var(--accent), var(--series-b), var(--viz-warm), var(--accent))" }} />
          DatoVivo
        </Link>
        <div className="flex items-center gap-1">
          <SiteNav sections={SECTIONS} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
