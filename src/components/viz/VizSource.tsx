import type { TableInfo } from "@/lib/ine";
import { fmtDateTimeMadrid } from "@/lib/format";

/** Nota de fuente de las visualizaciones: licencia del INE, fecha de consulta, tablas, avisos y atribución cartográfica. */
export function VizSource({ tables, fetchedAt, live, notes = [], map = false }: {
  tables: TableInfo[]; fetchedAt: string; live: boolean; notes?: string[]; map?: boolean;
}) {
  return (
    <aside aria-label="Fuente de los datos" className="card mt-10 p-5 text-sm text-muted">
      <p className="font-semibold text-text">
        Elaboración propia con datos extraídos del sitio web del INE:{" "}
        <a href="https://www.ine.es" className="underline text-accent" rel="noopener noreferrer">www.ine.es</a>
      </p>
      <p className="mt-1">
        Datos consultados el {fmtDateTimeMadrid(fetchedAt)}
        {live ? " (se renuevan cada 24 horas)" : " (copia local de respaldo: el INE no respondió en esta actualización)"}.
      </p>
      <ul className="mt-2 space-y-1">
        {tables.map((t) => (
          <li key={t.id}>
            <a href={t.url} className="underline text-accent" rel="noopener noreferrer">Tabla {t.id}: {t.name}</a>{" "}
            · última actualización en el INE: {fmtDateTimeMadrid(t.updated)}
          </li>
        ))}
      </ul>
      {notes.length ? (
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {notes.map((n) => <li key={n}>{n}</li>)}
        </ul>
      ) : null}
      {map ? (
        <p className="mt-3">
          Contornos provinciales: © Instituto Geográfico Nacional de España (IGN), servicio{" "}
          <a className="underline text-accent" href="https://www.ign.es/wfs-inspire/unidades-administrativas" rel="noopener noreferrer">«Unidades administrativas» (WFS INSPIRE)</a>,
          licencia{" "}
          <a className="underline text-accent" href="https://creativecommons.org/licenses/by/4.0/deed.es" rel="noopener noreferrer">CC BY 4.0</a>{" "}
          (scne.es). Geometría simplificada y Canarias desplazada en un recuadro por DatoVivo.
        </p>
      ) : null}
      <p className="mt-3">
        Los cálculos, indicadores derivados y textos son responsabilidad de DatoVivo. El Instituto Nacional de Estadística no participa ni patrocina esta web.
      </p>
    </aside>
  );
}
