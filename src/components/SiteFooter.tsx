import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-muted sm:grid-cols-2">
        <div className="space-y-2">
          <p className="font-semibold text-text">DatoVivo · proyecto sin fines comerciales</p>
          <p>
            Elaboración propia con datos extraídos del sitio web del INE:{" "}
            <a className="underline text-accent" href="https://www.ine.es" rel="noopener noreferrer">www.ine.es</a>. Datos reutilizados según
            las condiciones de uso del INE (licencia CC BY 4.0).
          </p>
          <p>
            El Instituto Nacional de Estadística no participa, no patrocina ni respalda esta web. Los cálculos, cruces e
            indicadores derivados son responsabilidad exclusiva de DatoVivo.
          </p>
        </div>
        <nav aria-label="Legal" className="sm:justify-self-end">
          <ul className="space-y-2">
            <li><Link className="underline" href="/aviso-legal">Aviso legal y fuentes</Link></li>
            <li><Link className="underline" href="/privacidad">Política de privacidad</Link></li>
            <li><Link className="underline" href="/metodologia">Metodología</Link></li>
            <li><a className="underline" href="https://github.com/torrecam/datovivo" rel="noopener noreferrer">Código fuente</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
