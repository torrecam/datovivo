"use client";
import { useState } from "react";
import Link from "next/link";

type S = { id: string; title: string; unit: string; group: string };

export function AlertForm({ series, enabled, defaultSeries, consentText }: { series: S[]; enabled: boolean; defaultSeries: string; consentText: string }) {
  const [kind, setKind] = useState<"nuevo_dato" | "umbral">("nuevo_dato");
  const [seriesId, setSeriesId] = useState(defaultSeries);
  const [status, setStatus] = useState<{ type: "idle" | "sending" | "ok" | "error"; msg?: string }>({ type: "idle" });
  const current = series.find((s) => s.id === seriesId);
  const groups = [...new Set(series.map((s) => s.group))];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus({ type: "sending" });
    try {
      const res = await fetch("/api/alertas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fd.get("email"), seriesId, kind, operator: fd.get("operator"), threshold: fd.get("threshold"),
          consent: fd.get("consent") === "on", website: fd.get("website"),
        }),
      });
      const j = await res.json();
      if (j.ok) setStatus({ type: "ok", msg: "¡Casi está! Te hemos enviado un email para confirmar la alerta. Revisa también la carpeta de spam." });
      else setStatus({ type: "error", msg: j.error ?? "No se pudo crear la alerta." });
    } catch {
      setStatus({ type: "error", msg: "No se pudo conectar. Inténtalo de nuevo." });
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-5" aria-describedby={!enabled ? "alerts-off" : undefined}>
      {!enabled ? (
        <p id="alerts-off" role="status" className="rounded-lg border border-warn p-3 text-sm">
          Las alertas por email no están activadas en este despliegue (falta configurar la base de datos). Mientras tanto puedes
          seguir cualquier serie con su feed RSS.
        </p>
      ) : null}
      <fieldset disabled={!enabled || status.type === "sending"} className="space-y-5 disabled:opacity-70">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Serie
          <select value={seriesId} onChange={(e) => setSeriesId(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-base">
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {series.filter((s) => s.group === g).map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Tipo de alerta</legend>
          <label className="flex items-center gap-2">
            <input type="radio" name="kind" checked={kind === "nuevo_dato"} onChange={() => setKind("nuevo_dato")} />
            Avisarme cada vez que se publique un dato nuevo
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="kind" checked={kind === "umbral"} onChange={() => setKind("umbral")} />
            Avisarme solo si el dato cruza un umbral
          </label>
        </fieldset>

        {kind === "umbral" ? (
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Condición
              <select name="operator" defaultValue="<" className="rounded-lg border border-border bg-surface px-3 py-2 text-base">
                <option value="<">baje de</option>
                <option value=">">supere</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Umbral {current ? `(${current.unit})` : ""}
              <input name="threshold" required inputMode="decimal" placeholder="8,0" className="w-32 rounded-lg border border-border bg-surface px-3 py-2 text-base" />
            </label>
          </div>
        ) : null}

        <label className="flex flex-col gap-1 text-sm font-medium">
          Tu email
          <input name="email" type="email" required autoComplete="email" className="rounded-lg border border-border bg-surface px-3 py-2 text-base" />
        </label>
        <div aria-hidden="true" className="hidden">
          <label>No rellenar <input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input name="consent" type="checkbox" required className="mt-1" />
          <span>{consentText} <Link href="/privacidad" className="underline text-accent">Política de privacidad</Link>.</span>
        </label>

        <button type="submit" className="btn-primary">{status.type === "sending" ? "Enviando…" : "Crear alerta"}</button>
      </fieldset>
      <p role="status" aria-live="polite" className={status.type === "error" ? "text-danger" : "text-ok"}>{status.msg ?? ""}</p>
    </form>
  );
}
