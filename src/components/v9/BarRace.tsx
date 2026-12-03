"use client";
import { useMemo } from "react";
import { PlayBar, lerp, useTimeline } from "./timeline";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const PAL = ["#2dd4bf", "#818cf8", "#f472b6", "#fbbf24", "#34d399", "#60a5fa", "#fb7185", "#a78bfa", "#f97316", "#22d3ee", "#facc15", "#c084fc"];
export type RaceItem = { id: string; n: string; v: number[] };

/** Carrera de barras: las N mayores de cada año, con valores y puestos interpolados fotograma a fotograma. */
export function BarRace({ years, items, top = 12, hl, label, mini = false }: { years: number[]; items: RaceItem[]; top?: number; hl?: string; label: string; mini?: boolean }) {
  const { t, playing, toggle, seek, ref } = useTimeline(years.length, { stepMs: mini ? 380 : 700, loop: mini });
  const col = useMemo(() => Object.fromEntries(items.map((it, i) => [it.id, it.id === hl ? "#f43f5e" : PAL[i % PAL.length]])), [items, hl]);
  const rankAt = useMemo(() => years.map((_, k) => { const s = [...items].sort((a, b) => (b.v[k] ?? 0) - (a.v[k] ?? 0)); return Object.fromEntries(s.map((x, i) => [x.id, i])); }), [years, items]);
  const i0 = Math.floor(t), i1 = Math.min(years.length - 1, i0 + 1), f = t - i0;
  const rows = items.map((it) => ({ it, v: lerp(it.v[i0] ?? 0, it.v[i1] ?? 0, f), r: lerp(rankAt[i0][it.id], rankAt[i1][it.id], f) })).filter((x) => x.r < top);
  const max = Math.max(1, ...rows.map((x) => x.v));
  const W = mini ? 440 : 760, BH = 30, G = 8, L = mini ? 118 : 150, H = top * (BH + G) + 10;
  const yr = years[Math.round(t)];
  return (
    <div ref={ref}>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${label}. Año ${yr}: ${rows.sort((a, b) => a.r - b.r).slice(0, 3).map((x) => x.it.n).join(", ")} encabezan`}>
          {rows.map(({ it, v, r }) => {
            const y = r * (BH + G) + 4, w = Math.max(2, (v / max) * (W - L - 90)); const op = r > top - 1 ? Math.max(0, top - r) : 1;
            return (
              <g key={it.id} transform={`translate(0 ${y.toFixed(1)})`} opacity={op}>
                <text x={L - 8} y={BH / 2 + 5} textAnchor="end" fontSize={mini ? 15 : 14} fontWeight={it.id === hl ? 800 : 600} fill="var(--text)">{it.n.length > 18 ? it.n.slice(0, 17) + "…" : it.n}</text>
                <rect x={L} width={w} height={BH} rx={6} fill={col[it.id]} />
                <text x={L + w + 8} y={BH / 2 + 5} fontSize="13" fill="var(--muted)" fontFamily="ui-monospace,monospace">{n0.format(v)}</text>
              </g>
            );
          })}
        </svg>
        <span aria-hidden="true" className={`dv-bignum pointer-events-none absolute bottom-1 right-2 leading-none text-faint opacity-60 ${mini ? "text-[40px]" : "text-[56px] sm:text-[96px]"}`}>{yr}</span>
      </div>
      {mini ? null : <PlayBar t={t} n={years.length} playing={playing} toggle={toggle} seek={seek} label={`Año ${yr}`} />}
    </div>
  );
}
