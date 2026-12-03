import Link from "next/link";

const lk = "text-muted no-underline hover:text-accent hover:underline";
/** Pie mínimo: destinos, legales (solo aquí) y la mención obligatoria al INE. */
export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface pb-4">
      <div className="dv-shell py-7 text-sm text-muted">
        <nav aria-label="Pie" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          <Link className={lk} href="/tu-historia">✨ Tu historia</Link>
          <Link className={lk} href="/hoy">Explorar todo</Link>
          <Link className={lk} href="/municipio">📍 Tu municipio</Link>
          <Link className={lk} href="/explorar">Explorar España</Link>
          <Link className={lk} href="/comparar">Comparar</Link>
          <Link className={lk} href="/alertas">🔔 Alertas</Link>
          <span aria-hidden="true" className="hidden text-border sm:inline">|</span>
          <Link className={lk} href="/metodologia">Metodología</Link>
          <Link className={lk} href="/aviso-legal">Aviso legal y fuentes</Link>
          <Link className={lk} href="/privacidad">Privacidad</Link>
        </nav>
        <p className="dv-measure mt-5 border-t border-border pt-4 text-[13px]">
          <b className="text-text">Powstats · sin fines comerciales.</b> Elaboración propia con datos extraídos del sitio web del INE:{" "}
          <a className="underline text-accent" href="https://www.ine.es" rel="noopener noreferrer">www.ine.es</a> y de los organismos citados en cada vista.
          Ninguno participa, patrocina ni avala esta web.
        </p>
      </div>
    </footer>
  );
}
