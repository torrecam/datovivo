"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { PlayBar, useTimeline } from "../v9/timeline";
import { dotDecTable } from "@/lib/dotcode";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
export type DotMapData = { w: number; h: number; can: number[]; paths: Record<string, string>; years: number[]; codes: string[]; names: string[]; x: number[]; y: number[]; last: number[]; enc: string[]; down: number[] };
const BUCKETS: [number, string][] = [[-0.3, "#dc2626"], [-0.1, "#f97316"], [0, "#fbbf24"], [0.1, "#5eead4"], [0.5, "#14b8a6"], [Infinity, "#22d3ee"]];
const bucket = (r: number) => BUCKETS.findIndex(([lim]) => r < lim);

/** España, punto a punto: los 8.100 municipios como puntos (área = habitantes, color = cambio desde el primer año), animados año a año en canvas. */
export function DotMap({ d, hl, mini = false }: { d: DotMapData; hl?: string; mini?: boolean }) {
  const n = d.codes.length, Y = d.years.length;
  const pop = useMemo(() => { const T = dotDecTable(); return d.enc.map((s) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = T[s.charCodeAt(i)] * d.last[i]; return a; }); }, [d.enc, d.last, n]);
  const order = useMemo(() => [...Array(n).keys()].sort((a, b) => pop[Y - 1][b] - pop[Y - 1][a]), [pop, n, Y]);
  const hi = hl ? d.codes.indexOf(hl) : -1;
  const { t, playing, toggle, seek, ref } = useTimeline(Y, { stepMs: mini ? 420 : 650, loop: mini });
  const cv = useRef<HTMLCanvasElement>(null); const base = useRef<HTMLCanvasElement | null>(null); const [cw, setCw] = useState(0);
  const [tip, setTip] = useState<{ i: number; x: number; y: number } | null>(null);
  useEffect(() => { const el = cv.current?.parentElement; if (!el) return; const ro = new ResizeObserver(([e]) => setCw(Math.round(e.contentRect.width))); ro.observe(el); return () => ro.disconnect(); }, []);
  // capa fija: contornos de provincias (IGN) y recuadro de Canarias
  useEffect(() => {
    if (!cw) return; const dpr = Math.min(2, window.devicePixelRatio || 1); const s = (cw / d.w) * dpr;
    const b = document.createElement("canvas"); b.width = cw * dpr; b.height = Math.round((cw * d.h) / d.w) * dpr; const x = b.getContext("2d")!;
    const cs = getComputedStyle(document.documentElement); x.setTransform(s, 0, 0, s, 0, 0);
    x.fillStyle = cs.getPropertyValue("--surface-2").trim() || "#1e293b"; x.strokeStyle = cs.getPropertyValue("--border").trim() || "#334155"; x.lineWidth = 0.8 / (cw / d.w);
    for (const p of Object.values(d.paths)) { const P = new Path2D(p); x.fill(P); x.stroke(P); }
    const [a, bb, c, e] = d.can; x.setLineDash([4, 4]); x.strokeRect(a - 8, bb - 8, c - a + 16, e - bb + 16);
    base.current = b;
  }, [cw, d]);
  const i0 = Math.floor(t), i1 = Math.min(Y - 1, i0 + 1), f = t - i0;
  const stats = { k: Math.round(t), down: d.down[Math.round(t)] ?? 0 }; // recuento exacto calculado en el servidor
  useEffect(() => {
    const c = cv.current; const b = base.current; if (!c || !b || !cw) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1); if (c.width !== b.width) { c.width = b.width; c.height = b.height; }
    const x = c.getContext("2d")!; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0);
    const s = (cw / d.w) * dpr; const k = 0.0105 * (mini ? 0.8 : 1); const paths = BUCKETS.map(() => new Path2D());
    const A = pop[i0], B = pop[i1], P0 = pop[0];
    for (const i of order) { const v = A[i] + (B[i] - A[i]) * f; const r = Math.max(0.55, Math.sqrt(v) * k) * s; const px = d.x[i] * s, py = d.y[i] * s; const p = paths[bucket(v / P0[i] - 1)]; p.moveTo(px + r, py); p.arc(px, py, r, 0, Math.PI * 2); }
    x.globalAlpha = 0.78; paths.forEach((p, j) => { x.fillStyle = BUCKETS[j][1]; x.fill(p); }); x.globalAlpha = 1;
    if (hi >= 0) { const v = A[hi] + (B[hi] - A[hi]) * f; const r = Math.max(3, Math.sqrt(v) * k) * s + 3 * dpr; x.strokeStyle = "#f43f5e"; x.lineWidth = 2.5 * dpr; x.beginPath(); x.arc(d.x[hi] * s, d.y[hi] * s, r, 0, Math.PI * 2); x.stroke(); }
  }, [t, cw, i0, i1, f, pop, order, d, hi, mini]);
  const grid = useMemo(() => { const g = new Map<number, number[]>(); for (let i = 0; i < n; i++) { const key = Math.floor(d.x[i] / 12) * 1000 + Math.floor(d.y[i] / 12); (g.get(key) ?? g.set(key, []).get(key)!).push(i); } return g; }, [d, n]);
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mini) return; const r = e.currentTarget.getBoundingClientRect(); const mx = ((e.clientX - r.left) / r.width) * d.w, my = ((e.clientY - r.top) / r.height) * d.h;
    let best = -1, bd = 64; const gx = Math.floor(mx / 12), gy = Math.floor(my / 12);
    for (let a = gx - 1; a <= gx + 1; a++) for (let b = gy - 1; b <= gy + 1; b++) for (const i of grid.get(a * 1000 + b) ?? []) { const dd = (d.x[i] - mx) ** 2 + (d.y[i] - my) ** 2; if (dd < bd || (dd < 64 && best >= 0 && pop[Y - 1][i] > pop[Y - 1][best] && dd < bd * 4)) { bd = dd; best = i; } }
    setTip(best >= 0 ? { i: best, x: e.clientX - r.left, y: e.clientY - r.top } : null);
  };
  const yr = d.years[Math.round(t)];
  const tv = tip ? pop[Math.round(t)][tip.i] : 0; const tch = tip ? (tv / pop[0][tip.i] - 1) * 100 : 0;
  return (
    <div ref={ref}>
      <div className="relative">
        <canvas ref={cv} onPointerMove={onMove} onPointerLeave={() => setTip(null)} className="block h-auto w-full touch-pan-y" style={{ aspectRatio: `${d.w} / ${d.h}` }} role="img"
          aria-label={`Mapa de puntos de los ${n0.format(n)} municipios. En ${yr}, ${n0.format(stats.down)} tienen menos habitantes que en ${d.years[0]}.`} />
        <span aria-hidden="true" className={`dv-bignum pointer-events-none absolute right-2 top-1 leading-none text-faint opacity-70 ${mini ? "text-[34px]" : "text-[44px] sm:text-[88px]"}`}>{yr}</span>
        {tip ? (
          <div className="pointer-events-none absolute z-10 rounded-xl border border-border bg-surface px-3 py-2 text-[13px] shadow-lg" style={{ left: Math.min(tip.x + 12, (cw || 300) - 190), top: Math.max(0, tip.y - 64) }}>
            <b>{d.names[tip.i]}</b><br />{n0.format(tv)} hab. en {yr} · <b className={tch >= 0 ? "text-ok" : "text-danger"}>{tch >= 0 ? "+" : "−"}{n0.format(Math.abs(tch))} %</b> desde {d.years[0]}
          </div>
        ) : null}
      </div>
      {mini ? null : (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted" aria-hidden="true">
            <span>Desde {d.years[0]}:</span>
            {["< −30 %", "−30 a −10 %", "−10 a 0 %", "0 a +10 %", "+10 a +50 %", "> +50 %"].map((l, j) => <span key={l} className="inline-flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: BUCKETS[j][1] }} />{l}</span>)}
          </div>
          <p className="mt-2 text-[14px]" aria-live="polite">En <b>{yr}</b>, <b className="dv-bignum text-[20px] text-danger">{n0.format(stats.down)}</b> de {n0.format(n)} municipios tienen menos habitantes que en {d.years[0]}.</p>
          <PlayBar t={t} n={Y} playing={playing} toggle={toggle} seek={seek} label={`Año ${yr}`} color="#14b8a6" />
        </>
      )}
    </div>
  );
}
