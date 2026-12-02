import Link from "next/link";
import { SECTIONS } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted">
        <nav aria-label="Mapa del sitio" className="grid gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {SECTIONS.map((s) => (
            <div key={s.id}>
              <h2 className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-text"><i aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.title}</h2>
              <ul className="mt-2 space-y-1.5">
                {s.items.map((i) => <li key={i.href}><Link className="text-muted no-underline hover:text-accent hover:underline" href={i.href}>{i.title}</Link></li>)}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="text-[12px] font-semibold uppercase tracking-wide text-text">Sobre DatoVivo</h2>
            <ul className="mt-2 space-y-1.5">
              <li><Link className="text-muted no-underline hover:text-accent hover:underline" href="/metodologia">Metodología</Link></li>
              <li><Link className="text-muted no-underline hover:text-accent hover:underline" href="/aviso-legal">Aviso legal y fuentes</Link></li>
              <li><Link className="text-muted no-underline hover:text-accent hover:underline" href="/privacidad">Política de privacidad</Link></li>
            </ul>
          </div>
        </nav>
        <div className="mt-8 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          <p>
            <b className="text-text">DatoVivo · proyecto sin fines comerciales.</b> Elaboración propia con datos extraídos del sitio web del INE:{" "}
            <a className="underline text-accent" href="https://www.ine.es" rel="noopener noreferrer">www.ine.es</a>, reutilizados según sus condiciones de uso
            (CC BY 4.0). Contornos provinciales: © IGN, CC BY 4.0.
          </p>
          <p>
            El Instituto Nacional de Estadística no participa, no patrocina ni respalda esta web. Los cálculos, cruces e
            indicadores derivados son responsabilidad exclusiva de DatoVivo.
          </p>
        </div>
      </div>
    </footer>
  );
}
