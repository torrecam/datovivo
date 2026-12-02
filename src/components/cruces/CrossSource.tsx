import type { TableInfo } from "@/lib/ine";
import { fmtDateMadrid, fmtDateTimeMadrid } from "@/lib/format";
import { SOURCES } from "@/lib/cruces/data";
import { SourceFooter } from "@/components/ui";

export type UsedSource = { key: keyof typeof SOURCES | string; period: string; fetchedAt: string; live: boolean; name?: string; url?: string };

/** Atribución de TODAS las fuentes de una vista cruzada: una línea visible (organismos + texto obligatorio del INE) y,
 *  plegados, la explicación del cálculo y el detalle de conjunto de datos, licencia, periodo y fecha de consulta. */
export function CrossSource({ sources, ineTables = [], notes = [] }: { sources: UsedSource[]; ineTables?: TableInfo[]; notes?: string[] }) {
  const usesIne = sources.some((s) => s.key === "ine") || ineTables.length > 0;
  return (
    <SourceFooter orgs={sources.map((s) => SOURCES[s.key]?.short ?? "")} ine={usesIne}
      how={notes.length ? <ul className="list-disc space-y-1 pl-5">{notes.map((n) => <li key={n}>{n}</li>)}</ul> : undefined}>
      <ul className="space-y-2">
        {sources.map((s) => {
          const x = SOURCES[s.key]; if (!x) return null;
          return (
            <li key={s.key + s.period} className="border-l-2 border-border pl-3">
              <b className="text-text">{x.org}</b> · <a href={s.url ?? x.url} className="underline text-accent" rel="noopener noreferrer">{s.name ?? x.name}</a>
              <br />Periodo: {s.period} · Consultado el {fmtDateTimeMadrid(s.fetchedAt)}
              {s.live ? "" : s.key === "ine" ? "" : ` (copia del ${fmtDateMadrid(s.fetchedAt)})`}
              <br />Licencia: <a href={x.licenseUrl} className="underline text-accent" rel="noopener noreferrer">{x.license}</a>
            </li>
          );
        })}
        {ineTables.map((t) => (
          <li key={t.id} className="border-l-2 border-border pl-3"><a href={t.url} className="underline text-accent" rel="noopener noreferrer">INE, tabla {t.id}: {t.name}</a> · actualizada en el INE el {fmtDateTimeMadrid(t.updated)}</li>
        ))}
      </ul>
    </SourceFooter>
  );
}
