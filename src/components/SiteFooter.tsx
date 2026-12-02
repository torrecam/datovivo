import Link from "next/link";
import { SECTIONS } from "@/lib/site";

const lk = "text-muted no-underline hover:text-accent hover:underline";
export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted">
        <nav aria-label="Mapa del sitio" className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-7">
          {SECTIONS.map((s) => (
            <div key={s.id}>
              <h2 className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-text"><i aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.title}</h2>
              <ul className="mt-2 space-y-1.5">
                {s.items.map((i) => <li key={i.href}><Link className={lk} href={i.href}>{i.nav}</Link></li>)}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="text-[12px] font-semibold uppercase tracking-wide text-text">DatoVivo</h2>
            <ul className="mt-2 space-y-1.5">
              <li><Link className={lk} href="/metodologia">Metodología</Link></li>
              <li><Link className={lk} href="/aviso-legal">Aviso legal y fuentes</Link></li>
              <li><Link className={lk} href="/privacidad">Privacidad</Link></li>
            </ul>
          </div>
        </nav>
        <p className="mt-6 border-t border-border pt-4 text-[13px]">
          <b className="text-text">DatoVivo · sin fines comerciales.</b> Elaboración propia con datos extraídos del sitio web del INE:{" "}
          <a className="underline text-accent" href="https://www.ine.es" rel="noopener noreferrer">www.ine.es</a> y de los organismos citados en cada vista.
          Ninguno participa, patrocina ni avala esta web. <Link className="underline text-accent" href="/aviso-legal">Licencias</Link>
        </p>
      </div>
    </footer>
  );
}
