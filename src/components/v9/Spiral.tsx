"use client";
import { useMemo } from "react";
import { PlayBar, useTimeline } from "./timeline";

const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const col = (v: number) => (v < 0 ? "#60a5fa" : v < 2 ? "#2dd4bf" : v < 4 ? "#a3e635" : v < 7 ? "#facc15" : v < 12 ? "#f97316" : v < 20 ? "#ef4444" : "#be123c");

/** Espiral de la inflación: cada vuelta es un año, el radio es la tasa anual del IPC de ese mes. */
export function Spiral({ s, mini = false }: { s: [string, number][]; mini?: boolean }) {
  const years = useMemo(() => [...new Set(s.map((x) => +x[0].slice(0, 4)))], [s]);
  const { t, playing, toggle, seek, ref } = useTimeline(s.length, { stepMs: mini ? 14 : 22, loop: mini });
  const C = 260, R0 = 34, K = 7.2; // radio = R0 + (tasa + 2) · K
  const rr = (v: number) => R0 + (Math.max(-2, v) + 2) * K;
  const pt = (k: string, v: number) => { const a = ((+k.slice(5, 7) - 1) / 12) * 2 * Math.PI - Math.PI / 2; return [C + rr(v) * Math.cos(a), C + rr(v) * Math.sin(a)]; };
  const shown = s.slice(0, Math.floor(t) + 1); // un punto por mes publicado, hasta el último
  const cur = shown.at(-1)!;
  const peak = useMemo(() => s.reduce((a, b) => (b[1] > a[1] ? b : a)), [s]);
  return (
    <div ref={ref} className={mini ? "relative" : "grid items-center gap-4 md:grid-cols-[1fr_15rem]"}>
      <svg viewBox={`-26 -6 ${2 * C + 52} ${2 * C + 12}`} className={`mx-auto block h-auto w-full ${mini ? "max-h-[12.5rem]" : "max-h-[min(78vh,40rem)]"}`} role="img" aria-label={`Espiral del IPC de ${years[0]} a ${years.at(-1)}: máximo del ${n1.format(peak[1])} % en ${MES[+peak[0].slice(5) - 1]} de ${peak[0].slice(0, 4)}; ahora ${n1.format(s.at(-1)![1])} %`}>
        {[0, 2, 10, 20].map((v) => <g key={v}><circle cx={C} cy={C} r={rr(v)} fill="none" stroke={v === 2 ? "var(--accent)" : "var(--border)"} strokeDasharray={v === 2 ? "4 4" : undefined} /><text x={C + 4} y={C - rr(v) - 3} fontSize="11" fill={v === 2 ? "var(--accent)" : "var(--faint)"} fontFamily="ui-monospace,monospace">{v} %</text></g>)}
        {MES.map((m, i) => { const a = (i / 12) * 2 * Math.PI - Math.PI / 2; return <text key={m} x={C + (rr(28) + 6) * Math.cos(a)} y={C + (rr(28) + 6) * Math.sin(a) + 4} textAnchor="middle" fontSize="11" fill="var(--faint)" fontFamily="ui-monospace,monospace">{m}</text>; })}
        {shown.slice(1).map((x, i) => { const [x0, y0] = pt(shown[i][0], shown[i][1]); const [x1, y1] = pt(x[0], x[1]); const age = shown.length - i; return <line key={x[0]} x1={x0} y1={y0} x2={x1} y2={y1} stroke={col(x[1])} strokeWidth={age < 13 ? 3.2 : 1.6} strokeLinecap="round" opacity={age < 13 ? 1 : 0.55} />; })}
        {cur ? (() => { const [x, y] = pt(cur[0], cur[1]); return <circle cx={x} cy={y} r={6} fill={col(cur[1])} stroke="var(--surface)" strokeWidth={2} />; })() : null}
        <text x={C} y={C + 8} textAnchor="middle" fontSize="30" fontWeight={800} fill="var(--text)" className="dv-bignum">{cur?.[0].slice(0, 4)}</text>
      </svg>
      {mini ? <span className="dv-bignum absolute bottom-0 right-1 text-[28px] leading-none" style={{ color: cur ? col(cur[1]) : undefined }}>{cur ? n1.format(cur[1]) : ""} %</span> : <div className="text-center md:text-left">
        <span className="block text-[13px] text-muted">IPC, tasa anual · {cur ? `${MES[+cur[0].slice(5) - 1]} ${cur[0].slice(0, 4)}` : ""}</span>
        <span className="dv-bignum block text-[52px] leading-none" style={{ color: cur ? col(cur[1]) : undefined }}>{cur ? n1.format(cur[1]) : "—"}<small className="ml-1 text-[18px] text-muted">%</small></span>
        <span className="mt-2 block text-[13px] text-muted">Máximo: <b className="text-text">{n1.format(peak[1])} %</b> ({MES[+peak[0].slice(5) - 1]} {peak[0].slice(0, 4)}) · línea discontinua: objetivo del 2 %</span>
        <div className="mt-2"><PlayBar t={t} n={s.length} playing={playing} toggle={toggle} seek={seek} label={`${cur ? MES[+cur[0].slice(5) - 1] : ""} ${cur?.[0].slice(0, 4)}`} color="#f97316" /></div>
      </div>}
    </div>
  );
}
