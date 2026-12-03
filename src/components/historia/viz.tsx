"use client";
import { useEffect, useRef, useState } from "react";

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = (v: number, d: number) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" }).format(v);

/** Cifra gigante que cuenta desde 0 al montar (sin animación con «reducir movimiento»). */
export function Count({ v, d = 0, ms = 1300 }: { v: number; d?: number; ms?: number }) {
  const [x, setX] = useState(v);
  useEffect(() => {
    if (reduced()) { setX(v); return; }
    let raf = 0; const t0 = performance.now(); setX(0);
    const step = (now: number) => { const p = Math.min(1, (now - t0) / ms); setX(v * (1 - Math.pow(1 - p, 4))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [v, ms]);
  return <>{fmt(x, d)}</>;
}

/** Línea que se dibuja (stroke-dashoffset) con relleno degradado y punto final pulsante. `upto` corta la serie (p. ej. tu año). */
export function DrawLine({ v, labels, upto, mark, label }: { v: (number | null)[]; labels: string[]; upto?: number; mark?: number; label: string }) {
  const W = 600, H = 220, P = 14;
  const pts = v.map((y, i) => (y == null ? null : ([i, y] as [number, number]))).filter((x): x is [number, number] => !!x);
  if (pts.length < 2) return null;
  const ys = pts.map((p) => p[1]); const mn = Math.min(...ys), mx = Math.max(...ys); const pad = (mx - mn) * 0.12 || 1;
  const X = (i: number) => P + (i / (v.length - 1)) * (W - 2 * P); const Y = (y: number) => P + (1 - (y - mn + pad) / (mx - mn + 2 * pad)) * (H - 2 * P - 18);
  const sel = upto == null ? pts : pts.filter((p) => p[0] <= upto);
  const d = sel.map((p, k) => `${k ? "L" : "M"}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("");
  const end = sel.at(-1)!; const m = mark != null ? pts.find((p) => p[0] === mark) : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible" role="img" aria-label={label}>
      <defs><linearGradient id="dl-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".38" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      <path d={`${d}L${X(end[0]).toFixed(1)},${H - 18}L${X(sel[0][0]).toFixed(1)},${H - 18}Z`} fill="url(#dl-g)" className="dv-st-fade" />
      <path d={d} fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="dv-st-draw" />
      {m ? <circle cx={X(m[0])} cy={Y(m[1])} r={7} fill="#fff" opacity={0.7} /> : null}
      <circle cx={X(end[0])} cy={Y(end[1])} r={9} fill="#fff" className="dv-st-pulse" />
      <text x={P} y={H - 2} fontSize="15" fill="rgba(255,255,255,.75)" fontFamily="ui-monospace,monospace">{labels[sel[0][0]]}</text>
      <text x={W - P} y={H - 2} fontSize="15" fill="rgba(255,255,255,.75)" textAnchor="end" fontFamily="ui-monospace,monospace">{labels[end[0]]}</text>
    </svg>
  );
}

/** Barras horizontales que crecen una tras otra (orígenes, comparaciones). */
export function GrowBars({ items, unit = "", label }: { items: { l: string; v: number; hi?: boolean }[]; unit?: string; label: string }) {
  const mx = Math.max(...items.map((i) => i.v), 1);
  return (
    <ul className="space-y-2.5" aria-label={label}>
      {items.map((it, k) => (
        <li key={it.l} className="text-[clamp(13px,3.6cqw,18px)]">
          <div className="flex justify-between gap-3 font-semibold"><span className="truncate">{it.l}</span><span className="tabular-nums">{fmt(it.v, 0)}{unit}</span></div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/15"><i className="dv-st-bar block h-full rounded-full" style={{ width: `${(it.v / mx) * 100}%`, background: it.hi ? "#fff" : "rgba(255,255,255,.65)", animationDelay: `${200 + k * 140}ms` }} /></div>
        </li>
      ))}
    </ul>
  );
}

/** Mini pirámide de la provincia con tu edad resaltada. */
export function PyrMini({ H, M, age, label }: { H: number[]; M: number[]; age: number; label: string }) {
  const n = H.length; const mx = Math.max(...H, ...M); const W = 600, Ht = 260, C = W / 2, bh = Ht / n;
  return (
    <svg viewBox={`0 0 ${W} ${Ht}`} className="block h-auto w-full" role="img" aria-label={label}>
      {H.map((h, a) => { const y = Ht - (a + 1) * bh; const on = a === age; const wh = (h / mx) * (C - 8), wm = (M[a] / mx) * (C - 8);
        return <g key={a} className="dv-st-row" style={{ animationDelay: `${a * 6}ms` }}>
          <rect x={C - wh} y={y} width={wh} height={Math.max(1, bh - 0.4)} fill={on ? "#fff" : "rgba(255,255,255,.38)"} />
          <rect x={C} y={y} width={wm} height={Math.max(1, bh - 0.4)} fill={on ? "#fff" : "rgba(255,255,255,.55)"} />
        </g>; })}
      <line x1={0} x2={W} y1={Ht - (age + 0.5) * bh} y2={Ht - (age + 0.5) * bh} stroke="#fff" strokeDasharray="5 5" opacity={0.8} />
      <text x={8} y={Math.max(16, Ht - (age + 0.5) * bh - 8)} fontSize="18" fontWeight={800} fill="#fff">tú</text>
    </svg>
  );
}

/** Anillo de porcentaje (similitud del gemelo). */
export function Ring({ pct, label }: { pct: number; label: string }) {
  const r = 70, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 180 180" className="mx-auto block h-auto w-[min(60%,15rem)]" role="img" aria-label={label}>
      <circle cx={90} cy={90} r={r} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth={16} />
      <circle cx={90} cy={90} r={r} fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 90 90)" className="dv-st-ring" style={{ "--c0": c } as React.CSSProperties} />
      <text x={90} y={102} textAnchor="middle" fontSize="38" fontWeight={800} fill="#fff">{pct} %</text>
    </svg>
  );
}

/** Fondo vivo: manchas de color que flotan (desactivado con «reducir movimiento» por CSS). */
export function Blobs() {
  return <div aria-hidden="true" className="dv-st-blobs"><i /><i /><i /></div>;
}

/** Monta los hijos solo cuando la tarjeta está activa (las animaciones arrancan al entrar). */
export function useOnce(active: boolean) { const r = useRef(false); if (active) r.current = true; return r.current; }
