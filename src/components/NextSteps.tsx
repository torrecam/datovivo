import Link from "next/link";
import { ALL_ITEMS, RELATED } from "@/lib/site";

/** Tres saltos con sentido a otras vistas, en formato compacto (icono + título). */
export function NextSteps({ from }: { from: string }) {
  const items = (RELATED[from] ?? []).map((h) => ALL_ITEMS.find((i) => i.href === h)).filter(Boolean) as typeof ALL_ITEMS;
  if (!items.length) return null;
  return (
    <nav aria-labelledby="sigue" className="mt-10">
      <h2 id="sigue" className="font-display text-lg font-bold tracking-tight">Sigue explorando</h2>
      <ul className="mt-2 grid gap-2 sm:grid-cols-3">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="card group flex h-full items-center gap-3 p-3 no-underline transition hover:border-accent" style={{ boxShadow: `inset 3px 0 0 ${i.section.color}` }}>
              <span aria-hidden="true" className="text-xl">{i.icon}</span>
              <span className="min-w-0 flex-1"><b className="font-display block text-[15.5px] text-text">{i.title}</b><span className="block truncate text-[12.5px] text-muted">{i.section.title}</span></span>
              <span aria-hidden="true" className="text-accent transition group-hover:translate-x-0.5">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
