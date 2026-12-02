import type { TableInfo } from "@/lib/ine";
import { fmtDateMadrid, fmtDateTimeMadrid } from "@/lib/format";
import { SOURCES } from "@/lib/cruces/data";

export type UsedSource = { key: keyof typeof SOURCES | string; period: string; fetchedAt: string; live: boolean; name?: string; url?: string };

/** Atribución de TODAS las fuentes de una vista cruzada: organismo, conjunto de datos, licencia, periodo y fecha de consulta,
 *  más el texto obligatorio del INE, el aviso de no participación y las advertencias sobre estimaciones. */
export function CrossSource({ sources, ineTables = [], notes = [] }: { sources: UsedSource[]; ineTables?: TableInfo[]; notes?: string[] }) {
  const usesIne = sources.some((s) => s.key === "ine");
  return (
    <aside aria-labelledby="fuentes" className="card mt-10 p-5 text-sm text-muted">
      <h2 id="fuentes" className="font-semibold text-text">Fuentes, licencias y avisos</h2>
      {usesIne ? (
        <p className="mt-1">
          Elaboración propia con datos extraídos del sitio web del INE:{" "}
          <a href="https://www.ine.es" className="underline text-accent" rel="noopener noreferrer">www.ine.es</a>
        </p>
      ) : null}
      <ul className="mt-3 space-y-3">
        {sources.map((s) => {
          const x = SOURCES[s.key]; if (!x) return null;
          return (
            <li key={s.key + s.period} className="border-l-2 border-border pl-3">
              <b className="text-text">{x.org}</b> ·{" "}
              <a href={s.url ?? x.url} className="underline text-accent" rel="noopener noreferrer">{s.name ?? x.name}</a>
              <br />Periodo: {s.period} · Consultado el {fmtDateTimeMadrid(s.fetchedAt)}
              {s.live ? " (se renueva cada 24 horas)" : s.key === "ine" ? "" : " (instantánea del " + fmtDateMadrid(s.fetchedAt) + ", se regenera periódicamente)"}
              <br />Licencia: <a href={x.licenseUrl} className="underline text-accent" rel="noopener noreferrer">{x.license}</a>
            </li>
          );
        })}
      </ul>
      {ineTables.length ? (
        <ul className="mt-3 space-y-1">
          {ineTables.map((t) => (
            <li key={t.id}><a href={t.url} className="underline text-accent" rel="noopener noreferrer">INE, tabla {t.id}: {t.name}</a> · última actualización en el INE: {fmtDateTimeMadrid(t.updated)}</li>
          ))}
        </ul>
      ) : null}
      {notes.length ? (
        <>
          <p className="mt-4 font-semibold text-text">Estimaciones y supuestos</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </>
      ) : null}
      <p className="mt-4">
        Cruces, cálculos, estimaciones y textos son responsabilidad exclusiva de DatoVivo. Ninguno de los organismos citados
        ({[...new Set(sources.map((s) => SOURCES[s.key]?.org.replace(/ \(.*\)$/, "")).filter(Boolean))].join(", ")}) participa, patrocina ni avala esta web
        ni las conclusiones que se muestran. Proyecto sin fines comerciales.
      </p>
    </aside>
  );
}
