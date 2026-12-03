"use client";
import { useState } from "react";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
export type FlowYear = { y: number; inn: [string, number][]; out: [string, number][]; tin: number; tout: number };

/** Sankey de tres columnas: de dónde llega la gente (izquierda) → la provincia → a dónde se va (derecha). */
export function Flows({ years, names, p }: { years: FlowYear[]; names: Record<string, string>; p: string }) {
  const [k, setK] = useState(years.length - 1); const [hov, setHov] = useState<string | null>(null);
  const Y = years[k]; const N = 7;
  const side = (arr: [string, number][], tot: number) => { const top = arr.slice(0, N); const rest = tot - top.reduce((s, x) => s + x[1], 0); return rest > 0 ? [...top, ["resto", rest] as [string, number]] : top; };
  const L = side(Y.inn, Y.tin), R = side(Y.out, Y.tout);
  const W = 900, H = 440, S = 215, NW = 14, GAP = 7, CX = W / 2 - NW / 2;
  const total = Math.max(Y.tin, Y.tout); const scale = (H - 20 - GAP * (N + 1)) / total;
  const col = (c: string) => (c === "resto" ? "var(--faint)" : `hsl(${(parseInt(c, 10) * 47) % 360} 70% 62%)`);
  const lay = (arr: [string, number][]) => { let y = 10 + ((H - 20) - (arr.reduce((s, x) => s + x[1] * scale, 0) + GAP * (arr.length - 1))) / 2; return arr.map(([c, v]) => { const h = Math.max(1.5, v * scale); const o = { c, v, y, h }; y += h + GAP; return o; }); };
  const ln = lay(L), rn = lay(R);
  const cinH = Y.tin * scale, coutH = Y.tout * scale; const cinY = (H - cinH) / 2, coutY = (H - coutH) / 2;
  let ci = cinY, co = coutY;
  const link = (x0: number, y0: number, x1: number, y1: number, h: number) => { const m = (x0 + x1) / 2; return `M${x0},${y0}C${m},${y0} ${m},${y1} ${x1},${y1}L${x1},${y1 + h}C${m},${y1 + h} ${m},${y0 + h} ${x0},${y0 + h}Z`; };
  const nm = (c: string) => (c === "resto" ? "Resto de provincias" : names[c] ?? c);
  const net = Y.tin - Y.tout;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="dv-seg" role="tablist" aria-label="Año">
          {years.map((x, i) => <button key={x.y} type="button" role="tab" aria-selected={i === k} onClick={() => setK(i)} className={`rounded-full px-3.5 py-2 text-[14px] font-bold ${i === k ? "bg-surface text-text shadow-sm" : "text-muted hover:text-text"}`}>{x.y}</button>)}
        </div>
        <p className="text-[14px]"><span className="text-muted">Saldo {Y.y}: </span><b className={`dv-bignum text-[22px] ${net >= 0 ? "text-ok" : "text-danger"}`}>{net >= 0 ? "+" : "−"}{n0.format(Math.abs(net))}</b></p>
      </div>
      <div className="mt-3 hidden sm:block">
        <svg key={Y.y} viewBox={`0 0 ${W} ${H}`} className="dv-wipe block h-auto w-full" role="img"
          aria-label={`${nm(p)} en ${Y.y}: llegan ${n0.format(Y.tin)} personas de otras provincias (sobre todo de ${ln.slice(0, 3).map((x) => nm(x.c)).join(", ")}) y se van ${n0.format(Y.tout)} (sobre todo a ${rn.slice(0, 3).map((x) => nm(x.c)).join(", ")})`}>
          {ln.map((x) => { const d = link(S + NW, x.y, CX, ci, x.h * (Y.tin * scale / cinH)); ci += x.h; return <path key={"i" + x.c} d={d} fill={col(x.c)} opacity={hov == null || hov === x.c ? 0.5 : 0.12} onMouseEnter={() => setHov(x.c)} onMouseLeave={() => setHov(null)}><title>{`${nm(x.c)} → ${nm(p)}: ${n0.format(x.v)}`}</title></path>; })}
          {rn.map((x) => { const d = link(CX + NW, co, W - S - NW, x.y, x.h); co += x.h; return <path key={"o" + x.c} d={d} fill={col(x.c)} opacity={hov == null || hov === x.c ? 0.5 : 0.12} onMouseEnter={() => setHov(x.c)} onMouseLeave={() => setHov(null)}><title>{`${nm(p)} → ${nm(x.c)}: ${n0.format(x.v)}`}</title></path>; })}
          <rect x={CX} y={Math.min(cinY, coutY)} width={NW} height={Math.max(cinH, coutH)} rx={4} fill="#f43f5e" />
          {ln.map((x) => <g key={"l" + x.c}><rect x={S} y={x.y} width={NW} height={x.h} rx={3} fill={col(x.c)} /><text x={S - 8} y={x.y + x.h / 2 + 4.5} textAnchor="end" fontSize="13" fill="var(--text)" fontWeight={hov === x.c ? 800 : 500}>{nm(x.c)} <tspan fill="var(--muted)" fontFamily="ui-monospace,monospace" fontSize="11.5">{n0.format(x.v)}</tspan></text></g>)}
          {rn.map((x) => <g key={"r" + x.c}><rect x={W - S - NW} y={x.y} width={NW} height={x.h} rx={3} fill={col(x.c)} /><text x={W - S + 8} y={x.y + x.h / 2 + 4.5} fontSize="13" fill="var(--text)" fontWeight={hov === x.c ? 800 : 500}>{nm(x.c)} <tspan fill="var(--muted)" fontFamily="ui-monospace,monospace" fontSize="11.5">{n0.format(x.v)}</tspan></text></g>)}
          <text x={W / 2} y={H - 2} textAnchor="middle" fontSize="12" fill="var(--faint)">llegan {n0.format(Y.tin)} → {nm(p)} → se van {n0.format(Y.tout)}</text>
        </svg>
      </div>
      <div className="mt-3 space-y-4 sm:hidden" aria-hidden="true">
        <Half title={`Llegan a ${nm(p)}`} arr={L} tot={Y.tin} dir="in" nm={nm} col={col} hov={hov} setHov={setHov} />
        <Half title={`Se van de ${nm(p)}`} arr={R} tot={Y.tout} dir="out" nm={nm} col={col} hov={hov} setHov={setHov} />
      </div>
    </div>
  );
}

/** Versión vertical para móvil: dos medios diagramas apilados (llegadas → provincia; provincia → salidas), sin desplazamiento lateral. */
function Half({ title, arr, tot, dir, nm, col, hov, setHov }: { title: string; arr: [string, number][]; tot: number; dir: "in" | "out"; nm: (c: string) => string; col: (c: string) => string; hov: string | null; setHov: (c: string | null) => void }) {
  const W = 400, H = 300, NW = 12, GAP = 6, LBL = 150; const sc = (H - 16 - GAP * (arr.length - 1)) / Math.max(1, tot);
  const nx = dir === "in" ? LBL + 6 : W - LBL - 6 - NW; const cx = dir === "in" ? W - 22 - NW : 22;
  let y = 8; const nodes = arr.map(([c, v]) => { const h = Math.max(1.5, v * sc); const o = { c, v, y, h }; y += h + GAP; return o; });
  const cH = tot * sc, cY = (H - cH) / 2; let cc = cY;
  const link = (x0: number, y0: number, x1: number, y1: number, h: number) => { const m = (x0 + x1) / 2; return `M${x0},${y0}C${m},${y0} ${m},${y1} ${x1},${y1}L${x1},${y1 + h}C${m},${y1 + h} ${m},${y0 + h} ${x0},${y0 + h}Z`; };
  return (
    <div>
      <p className="text-[13px] font-bold text-muted">{title} · {n0.format(tot)}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="dv-wipe mt-1 block h-auto w-full">
        {nodes.map((x) => { const d = dir === "in" ? link(nx + NW, x.y, cx, cc, x.h) : link(cx + NW, cc, nx, x.y, x.h); cc += x.h; return <path key={x.c} d={d} fill={col(x.c)} opacity={hov == null || hov === x.c ? 0.5 : 0.12} onClick={() => setHov(hov === x.c ? null : x.c)} />; })}
        <rect x={cx} y={cY} width={NW} height={cH} rx={4} fill="#f43f5e" />
        {nodes.map((x) => <g key={"n" + x.c}><rect x={nx} y={x.y} width={NW} height={x.h} rx={3} fill={col(x.c)} />
          <text x={dir === "in" ? nx - 6 : nx + NW + 6} y={x.y + x.h / 2 + 4.5} textAnchor={dir === "in" ? "end" : "start"} fontSize="14" fill="var(--text)" fontWeight={hov === x.c ? 800 : 500}>{nm(x.c).length > 14 ? nm(x.c).slice(0, 13) + "…" : nm(x.c)} <tspan fill="var(--muted)" fontFamily="ui-monospace,monospace" fontSize="12">{n0.format(x.v)}</tspan></text></g>)}
      </svg>
    </div>
  );
}
