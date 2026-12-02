import Link from "next/link";
import { sectionOf } from "@/lib/site";

/** Cabecera común de todas las vistas: miga de pan por tema, título, entradilla y, opcionalmente, controles. */
export function PageHeader({ href, title, highlight, lead, children, compact = false }: {
  href: string; title: string; highlight?: string; lead: React.ReactNode; children?: React.ReactNode; compact?: boolean;
}) {
  const s = sectionOf(href);
  return (
    <header className="mb-6">
      <nav aria-label="Estás en" className="dv-eyebrow flex flex-wrap items-center gap-2">
        <Link href="/" className="text-accent no-underline hover:underline">Inicio</Link>
        <span aria-hidden="true">/</span>
        {s ? <><span className="inline-flex items-center gap-1.5"><i aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.title}</span></> : null}
      </nav>
      <h1 className={`dv-display mt-2 max-w-4xl ${compact ? "text-3xl sm:text-5xl" : "text-4xl sm:text-6xl"}`}>
        {title}{highlight ? <> <span className="dv-grad">{highlight}</span></> : null}
      </h1>
      <div className="mt-3 max-w-2xl text-lg text-muted">{lead}</div>
      {children ? <div className="mt-4">{children}</div> : null}
    </header>
  );
}
