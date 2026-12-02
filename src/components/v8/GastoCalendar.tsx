"use client";
import { useState } from "react";

export type CalYear = { y: string; start: string; v: (number | null)[]; peaks: { k: string; v: number; name: string | null }[] };
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 });
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DOW = ["L", "", "X", "", "V", "", "D"];
/** Escala: 100 = día medio del año. */
export const CAL_STEPS = [
  { max: 40, c: "#334155", l: "<40" }, { max: 80, c: "#1e5a7a", l: "40–80" }, { max: 110, c: "#0f8f86", l: "80–110" },
  { max: 140, c: "#f2b84b", l: "110–140" }, { max: 180, c: "#f97316", l: "140–180" }, { max: Infinity, c: "#e11d48", l: ">180" },
];
const col = (v: number | null) => (v == null ? "var(--surface-2)" : CAL_STEPS.find((s) => v < s.max)!.c);
const fmtDay = (k: string) => { const [, m, d] = k.split("-").map(Number); return `${d} ${MES[m - 1]}`; };
const dowOf = (k: string) => (new Date(k + "T12:00:00Z").getUTCDay() + 6) % 7; // lunes = 0

/** Calendario de un año en rejilla semanal (como un mapa de contribuciones): cada casilla es un día. */
export function GastoCalendar({ years }: { years: CalYear[] }) {
  const full = years.findLastIndex((y) => y.v.filter((x) => x != null).length >= 360);
  const [sel, setSel] = useState(full >= 0 ? full : years.length - 1);
  const Y = years[sel]; const off = dowOf(Y.start); const C = 15, G = 3;
  const weeks = Math.ceil((Y.v.length + off) / 7); const W = 26 + weeks * C, H = 18 + 7 * C;
  const top = new Set(Y.peaks.map((p) => p.k));
  const cells = Y.v.map((v, i) => { const j = i + off; const t = Date.parse(Y.start + "T12:00:00Z") + i * 864e5; const k = new Date(t).toISOString().slice(0, 10); return { k, v, x: 26 + Math.floor(j / 7) * C, y: 18 + (j % 7) * C }; });
  const monthX = MES.map((_, m) => { const c = cells.find((x) => +x.k.slice(5, 7) === m + 1); return c ? c.x : null; });
  return (
    <div>
      <div className="dv-seg" role="tablist" aria-label="Año">
        {years.map((y, i) => <button key={y.y} type="button" role="tab" aria-selected={i === sel} onClick={() => setSel(i)}
          className={`rounded-full px-3.5 py-2 text-[14px] font-bold ${i === sel ? "bg-surface text-text shadow-sm" : "text-muted hover:text-text"}`}>{y.y}</button>)}
      </div>
      <div className="mt-3 overflow-x-auto pb-1">
        <svg key={Y.y} viewBox={`0 0 ${W} ${H}`} className="dv-wipe block h-auto min-w-[720px] w-full" role="img" aria-label={`Ventas diarias del comercio minorista de grandes empresas en ${Y.y}; días más fuertes: ${Y.peaks.map((p) => fmtDay(p.k)).join(", ")}`}>
          {monthX.map((x, m) => (x == null ? null : <text key={m} x={x} y={11} fontSize="10" fill="var(--faint)" fontFamily="ui-monospace,monospace">{MES[m]}</text>))}
          {DOW.map((d, i) => (d ? <text key={i} x={0} y={18 + i * C + 10.5} fontSize="9.5" fill="var(--faint)" fontFamily="ui-monospace,monospace">{d}</text> : null))}
          {cells.map((c) => (
            <rect key={c.k} x={c.x} y={c.y} width={C - G} height={C - G} rx={3} fill={col(c.v)} stroke={top.has(c.k) ? "var(--text)" : "none"} strokeWidth={top.has(c.k) ? 1.6 : 0}>
              <title>{`${fmtDay(c.k)} ${c.k.slice(0, 4)}: ${c.v == null ? "sin dato" : `${n0.format(c.v)} (día medio = 100)`}`}</title>
            </rect>
          ))}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] text-muted" aria-hidden="true">
        <span>menos</span>{CAL_STEPS.map((s) => <i key={s.l} title={s.l} className="inline-block h-3 w-3 rounded-[3px]" style={{ background: s.c }} />)}<span>más</span>
        <span className="ml-2">100 = día medio de {Y.y}</span>
      </div>
      <ol className="dv-stagger mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {Y.peaks.map((p, i) => (
          <li key={p.k} className="card dv-kpi relative p-3" style={{ "--c": col(p.v) } as React.CSSProperties}>
            <span className="text-[12px] font-bold text-muted">#{i + 1} · {fmtDay(p.k)}</span>
            <span className="dv-bignum block text-[26px] leading-tight">×{(p.v / 100).toLocaleString("es-ES", { maximumFractionDigits: 1 })}</span>
            <span className="block truncate text-[12.5px] text-muted">{p.name ?? ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"][dowOf(p.k)]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
