"use client";
import { useMemo, useState } from "react";
import { PlayBar, lerp, useTimeline } from "./timeline";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
export type BubblePt = { c: string; n: string; p: string; rent: (number | null)[]; pop: (number | null)[] };
const fill = (a: (number | null)[]) => { const o = [...a]; let last: number | null = null; for (let i = 0; i < o.length; i++) { if (o[i] == null) o[i] = last; else last = o[i]; } let nx: number | null = null; for (let i = o.length - 1; i >= 0; i--) { if (o[i] == null) o[i] = nx; else nx = o[i]; } return o as number[]; };

/** Burbujas tipo Gapminder: x = habitantes (escala log), y = alquiler mediano, área = habitantes; se mueven año a año. */
export function Bubbles({ years, pts, hl, label }: { years: number[]; pts: BubblePt[]; hl?: string; label: string }) {
  const { t, playing, toggle, seek, ref } = useTimeline(years.length, { stepMs: 900 });
  const [sel, setSel] = useState<string | null>(hl ?? null);
  const P = useMemo(() => pts.map((p) => ({ ...p, R: fill(p.rent), N: fill(p.pop) })), [pts]);
  const W = 760, H = 420, L = 52, Rm = 16, T = 14, B = 34;
  const pops = P.flatMap((p) => p.N), rents = P.flatMap((p) => p.R);
  const lx0 = Math.log10(Math.max(50, Math.min(...pops) * 0.8)), lx1 = Math.log10(Math.max(...pops) * 1.25);
  const y0 = Math.floor(Math.min(...rents) / 100) * 100, y1 = Math.ceil(Math.max(...rents) / 100) * 100;
  const X = (v: number) => L + ((Math.log10(Math.max(50, v)) - lx0) / (lx1 - lx0)) * (W - L - Rm), Y = (v: number) => H - B - ((v - y0) / (y1 - y0)) * (H - B - T);
  const rad = (v: number) => Math.max(3, Math.sqrt(v / Math.max(...pops)) * 34);
  const i0 = Math.floor(t), i1 = Math.min(years.length - 1, i0 + 1), f = t - i0;
  const cur = P.map((p) => ({ p, x: X(lerp(p.N[i0], p.N[i1], f)), y: Y(lerp(p.R[i0], p.R[i1], f)), r: rad(lerp(p.N[i0], p.N[i1], f)), rent: lerp(p.R[i0], p.R[i1], f), pop: lerp(p.N[i0], p.N[i1], f) })).sort((a, b) => b.r - a.r);
  const s = sel ? P.find((p) => p.c === sel) : null;
  const trail = s ? s.R.slice(0, i0 + 1).map((r, k) => `${k ? "L" : "M"}${X(s.N[k]).toFixed(1)},${Y(r).toFixed(1)}`).join("") : "";
  const xt = [100, 1000, 10000, 100000, 1000000].filter((v) => Math.log10(v) >= lx0 && Math.log10(v) <= lx1);
  const yr = years[Math.round(t)];
  return (
    <div ref={ref}>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${label}. ${yr}.`}>
          {xt.map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={T} y2={H - B} stroke="var(--border)" strokeDasharray="2 4" /><text x={X(v)} y={H - B + 16} fontSize="11" textAnchor="middle" fill="var(--faint)" fontFamily="ui-monospace,monospace">{n0.format(v)}</text></g>)}
          {Array.from({ length: (y1 - y0) / 100 + 1 }, (_, k) => y0 + k * 100).filter((_, k, a) => a.length < 10 || k % 2 === 0).map((v) => <g key={v}><line x1={L} x2={W - Rm} y1={Y(v)} y2={Y(v)} stroke="var(--border)" strokeDasharray="2 4" /><text x={L - 6} y={Y(v) + 4} fontSize="11" textAnchor="end" fill="var(--faint)" fontFamily="ui-monospace,monospace">{v} €</text></g>)}
          <text x={W - Rm} y={H - 4} fontSize="11.5" textAnchor="end" fill="var(--muted)">habitantes (escala log) →</text>
          <text x={L + 4} y={T + 10} fontSize="11.5" fill="var(--muted)">↑ alquiler mediano €/mes</text>
          {trail ? <path d={trail} fill="none" stroke="var(--text)" strokeWidth={1.5} strokeDasharray="3 3" opacity={0.7} /> : null}
          {cur.map(({ p, x, y, r, rent, pop }) => (
            <circle key={p.c} cx={x} cy={y} r={r} fill={p.c === sel ? "#f43f5e" : `hsl(${(parseInt(p.p, 10) * 47) % 360} 65% 60%)`} fillOpacity={p.c === sel ? 0.95 : 0.55} stroke={p.c === sel ? "var(--text)" : "var(--surface)"} strokeWidth={p.c === sel ? 2 : 0.8}
              onClick={() => setSel(p.c === sel ? null : p.c)} style={{ cursor: "pointer" }}>
              <title>{`${p.n}: ${n0.format(rent)} €/mes, ${n0.format(pop)} hab.`}</title>
            </circle>
          ))}
          {s ? (() => { const c = cur.find((x) => x.p.c === s.c)!; return <text x={c.x + c.r + 6} y={c.y + 4} fontSize="13" fontWeight={800} fill="var(--text)" paintOrder="stroke" stroke="var(--surface)" strokeWidth={4}>{s.n} · {n0.format(c.rent)} €</text>; })() : null}
        </svg>
        <span aria-hidden="true" className="dv-bignum pointer-events-none absolute right-4 top-2 text-[48px] leading-none text-faint opacity-50 sm:text-[88px]">{yr}</span>
      </div>
      <PlayBar t={t} n={years.length} playing={playing} toggle={toggle} seek={seek} label={`Año ${yr}`} color="#f43f5e" />
    </div>
  );
}
