import Link from "next/link";
import { sectionOf } from "@/lib/site";

/** Cabecera común: miga (con el color del destino), título y UNA línea de entradilla; opcionalmente, controles. */
export function PageHeader({ href, title, highlight, lead, children, compact = false }: {
  href: string; title: string; highlight?: string; lead: React.ReactNode; children?: React.ReactNode; compact?: boolean;
}) {
  const s = sectionOf(href);
  return (
    <header className="mb-6">
      <nav aria-label="Estás en" className="dv-eyebrow flex flex-wrap items-center gap-2">
        <Link href="/" className="text-accent no-underline hover:underline">Inicio</Link>
        {s ? <><span aria-hidden="true">/</span>{s.href !== href ? <Link href={s.href} className="inline-flex items-center gap-1.5 text-muted no-underline hover:underline"><i aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.title}</Link>
          : <span className="inline-flex items-center gap-1.5 text-muted"><i aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.title}</span>}</> : null}
      </nav>
      <h1 className={`dv-display mt-2 max-w-4xl ${compact ? "text-3xl sm:text-5xl" : "text-4xl sm:text-6xl"}`}>
        {title}{highlight ? <> <span className="dv-grad">{highlight}</span></> : null}
      </h1>
      <p className="dv-one mt-3">{lead}</p>
      {children ? <div className="mt-4">{children}</div> : null}
    </header>
  );
}
