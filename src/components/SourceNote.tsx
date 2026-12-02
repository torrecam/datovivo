import type { TableInfo } from "@/lib/ine";
import { fmtDateTimeMadrid } from "@/lib/format";

/** Nota de fuente obligatoria en cada vista (condiciones de reutilización del INE). */
export function SourceNote({ tables, extra }: { tables: TableInfo[]; extra?: string }) {
  return (
    <aside aria-label="Fuente de los datos" className="card mt-8 p-4 text-sm text-muted">
      <p className="font-semibold text-text">Fuente</p>
      <p className="mt-1">
        Elaboración propia con datos extraídos del sitio web del INE:{" "}
        <a href="https://www.ine.es" className="underline text-accent" rel="noopener noreferrer">www.ine.es</a>
      </p>
      <ul className="mt-2 space-y-1">
        {tables.map((t) => (
          <li key={t.id}>
            <a href={t.url} className="underline text-accent" rel="noopener noreferrer">
              Tabla {t.id}: {t.name}
            </a>{" "}
            · última actualización en el INE: {fmtDateTimeMadrid(t.updated)}
          </li>
        ))}
      </ul>
      {extra ? <p className="mt-2">{extra}</p> : null}
      <p className="mt-2">El INE no participa ni patrocina esta web. Datos consultados en tiempo real (caché máx. 6 horas).</p>
    </aside>
  );
}
