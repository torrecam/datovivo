import Link from "next/link";
import { ALL_ITEMS, RELATED } from "@/lib/site";

/** Llamada a la acción común al final de cada vista: tres saltos con sentido a otras vistas. */
export function NextSteps({ from }: { from: string }) {
  const items = (RELATED[from] ?? []).map((h) => ALL_ITEMS.find((i) => i.href === h)).filter(Boolean) as typeof ALL_ITEMS;
  if (!items.length) return null;
  return (
    <section aria-labelledby="sigue" className="mt-10">
      <h2 id="sigue" className="font-display text-xl font-bold tracking-tight">Sigue explorando</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="card group flex h-full flex-col p-4 no-underline transition hover:border-accent">
              <span className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted"><i aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: i.section.color }} />{i.section.title}</span>
              <b className="font-display mt-1 text-[17px] text-text">{i.title}</b>
              <span className="mt-1 flex-1 text-[13.5px] text-muted">{i.desc}</span>
              <span className="mt-2 text-sm font-semibold text-accent">{i.cta} <span aria-hidden="true" className="inline-block transition group-hover:translate-x-0.5">→</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
