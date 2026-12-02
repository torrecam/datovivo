import type { TableInfo } from "@/lib/ine";
import { fmtDateTimeMadrid } from "@/lib/format";
import { SourceFooter } from "@/components/ui";

/** Pie de fuente de las visualizaciones del INE: una línea visible y el detalle (tablas, fechas, avisos, cartografía) plegado. */
export function VizSource({ tables, fetchedAt, live, notes = [], map = false }: {
  tables: TableInfo[]; fetchedAt: string; live: boolean; notes?: string[]; map?: boolean;
}) {
  return (
    <SourceFooter orgs={["INE", map ? "IGN (contornos)" : ""]}
      how={notes.length ? <ul className="list-disc space-y-1 pl-5">{notes.map((n) => <li key={n}>{n}</li>)}</ul> : undefined}>
      <p>Consultado el {fmtDateTimeMadrid(fetchedAt)}{live ? " (se renueva cada 24 horas)" : " (copia local: el INE no respondió en esta actualización)"}. Licencia: <a className="underline text-accent" href="https://www.ine.es/aviso_legal" rel="noopener noreferrer">aviso legal del INE</a>.</p>
      <ul className="space-y-1">
        {tables.map((t) => (
          <li key={t.id}><a href={t.url} className="underline text-accent" rel="noopener noreferrer">Tabla {t.id}: {t.name}</a> · actualizada en el INE el {fmtDateTimeMadrid(t.updated)}</li>
        ))}
      </ul>
      {map ? (
        <p>
          Contornos provinciales: © Instituto Geográfico Nacional (IGN), servicio{" "}
          <a className="underline text-accent" href="https://www.ign.es/wfs-inspire/unidades-administrativas" rel="noopener noreferrer">«Unidades administrativas» (WFS INSPIRE)</a>,{" "}
          <a className="underline text-accent" href="https://creativecommons.org/licenses/by/4.0/deed.es" rel="noopener noreferrer">CC BY 4.0</a> (scne.es). Geometría simplificada y Canarias en recuadro.
        </p>
      ) : null}
    </SourceFooter>
  );
}
