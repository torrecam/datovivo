import type { TableInfo } from "@/lib/ine";
import { fmtDateTimeMadrid } from "@/lib/format";
import { SourceFooter } from "@/components/ui";

/** Nota de fuente obligatoria (condiciones de reutilización del INE): una línea visible y el detalle plegado. */
export function SourceNote({ tables, extra }: { tables: TableInfo[]; extra?: string }) {
  return (
    <SourceFooter orgs={["INE"]} how={extra ? <p>{extra}</p> : undefined}>
      <ul className="space-y-1">
        {tables.map((t) => (
          <li key={t.id}><a href={t.url} className="underline text-accent" rel="noopener noreferrer">Tabla {t.id}: {t.name}</a> · actualizada en el INE el {fmtDateTimeMadrid(t.updated)}</li>
        ))}
      </ul>
      <p>Datos consultados en tiempo real (caché máxima de 6 horas). Licencia: <a className="underline text-accent" href="https://www.ine.es/aviso_legal" rel="noopener noreferrer">aviso legal del INE</a>.</p>
    </SourceFooter>
  );
}
