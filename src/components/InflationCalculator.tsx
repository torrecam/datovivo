"use client";
import { useMemo, useState } from "react";
import { weightedInflation, type GroupRate } from "@/lib/inflation";
import { ContributionBars } from "./charts-lazy";

const f1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function InflationCalculator({
  groups, published, nationalPublished, provName, periodLabel,
}: {
  groups: GroupRate[]; published: number; nationalPublished: number | null; provName: string; periodLabel: string;
}) {
  // Pesos en % del gasto (las ponderaciones oficiales vienen en tanto por mil)
  const official = useMemo(() => Object.fromEntries(groups.map((g) => [g.code, Math.round(g.officialWeight) / 10])), [groups]);
  const [w, setW] = useState<Record<string, number>>(official);
  const officialCalc = useMemo(() => weightedInflation(groups, Object.fromEntries(groups.map((g) => [g.code, g.officialWeight]))), [groups]);
  const mine = useMemo(() => weightedInflation(groups, w), [groups, w]);
  const isOfficial = groups.every((g) => Math.abs((w[g.code] ?? 0) - official[g.code]) < 1e-9);
  const diff = mine.rate - published;

  const set = (code: string, v: number) => setW((prev) => ({ ...prev, [code]: Math.max(0, Math.min(100, Number.isFinite(v) ? v : 0)) }));

  const bars = groups.map((g) => {
    const c = mine.contributions.find((x) => x.code === g.code)!;
    return { name: g.name, rate: g.rate, contribution: c.contribution };
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <section aria-labelledby="pesos" className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="pesos" className="text-lg font-semibold">¿En qué gastas tu dinero?</h2>
          <button type="button" className="btn-ghost text-sm" onClick={() => setW(official)} disabled={isOfficial}>
            Restablecer pesos oficiales
          </button>
        </div>
        <p className="mt-1 text-sm text-muted">
          Peso de cada grupo en tu gasto (%). Por defecto, las ponderaciones oficiales de {provName}. No hace falta que sumen
          100: se normalizan. Suma actual: <strong className="text-text">{f1.format(mine.totalWeight)} %</strong>.
        </p>
        <ul className="mt-4 space-y-4">
          {groups.map((g) => {
            const id = `w-${g.code}`;
            const share = mine.contributions.find((c) => c.code === g.code)!.share * 100;
            return (
              <li key={g.code}>
                <div className="flex items-baseline justify-between gap-3">
                  <label htmlFor={id} className="text-sm font-medium">{g.name}</label>
                  <span className="text-xs text-muted tabular-nums">
                    sube un {f1.format(g.rate)} % · {f1.format(share)} % de tu cesta
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <input id={id} type="range" min={0} max={50} step={0.5} value={Math.min(50, w[g.code] ?? 0)}
                    onChange={(e) => set(g.code, Number(e.target.value))} className="w-full" aria-describedby={`${id}-o`} />
                  <input type="number" inputMode="decimal" min={0} max={100} step={0.1} value={w[g.code] ?? 0}
                    onChange={(e) => set(g.code, Number(e.target.value))}
                    className="w-20 rounded-md border border-border bg-surface px-2 py-1 text-right tabular-nums"
                    aria-label={`Peso de ${g.name} en %`} />
                </div>
                <p id={`${id}-o`} className="sr-only">Peso oficial: {f1.format(official[g.code])} %</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="resultado" className="space-y-4">
        <div className="card p-5" aria-live="polite">
          <h2 id="resultado" className="text-lg font-semibold">Tu inflación personal · {periodLabel}</h2>
          <p className="mt-3 text-5xl font-bold tracking-tight text-accent tabular-nums">{f1.format(mine.rate)} %</p>
          <p className="mt-2 text-muted">
            IPC general publicado para {provName}: <strong className="text-text">{f1.format(published)} %</strong>
            {nationalPublished !== null ? <> · España: <strong className="text-text">{f1.format(nationalPublished)} %</strong></> : null}
          </p>
          <p className="mt-2">
            {isOfficial
              ? <>Con los pesos oficiales el cálculo da <strong>{f2.format(officialCalc.rate)} %</strong>, que redondeado coincide {Math.abs(Math.round(officialCalc.rate * 10) / 10 - published) < 0.051 ? "" : "aproximadamente "}con el dato publicado.</>
              : Math.abs(diff) < 0.05
                ? <>Tu inflación es prácticamente igual a la oficial.</>
                : <>Tu inflación está <strong className={diff > 0 ? "text-danger" : "text-ok"}>{f1.format(Math.abs(diff))} puntos {diff > 0 ? "por encima" : "por debajo"}</strong> del IPC de tu provincia.</>}
          </p>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold">Qué grupos empujan tu inflación</h3>
          <p className="text-sm text-muted">Aportación de cada grupo, en puntos porcentuales (peso × variación anual).</p>
          <ContributionBars data={bars} ariaLabel={`Aportación de cada grupo de gasto a tu inflación personal de ${f1.format(mine.rate)} %`} />
        </div>
      </section>
    </div>
  );
}
