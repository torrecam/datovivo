"use client";
import { PlayBar, useTimeline } from "../v9/timeline";

export type LineS = { name: string; color: string; v: (number | null)[]; dashed?: boolean };
const fmt = (v: number, d: number) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" }).format(v);

/** Líneas que se dibujan en el tiempo, con el valor de cada serie siguiendo su punta (para comparar municipio, provincia y España). */
export function AnimLines({ labels, series, digits = 1, unit = "", base, stepMs = 260, label }: { labels: string[]; series: LineS[]; digits?: number; unit?: string; base?: number; stepMs?: number; label: string }) {
  const n = labels.length; const { t, playing, toggle, seek, ref } = useTimeline(n, { stepMs });
  const all = series.flatMap((s) => s.v.filter((x): x is number => x != null)); const min = Math.min(...all, base ?? Infinity), max = Math.max(...all, base ?? -Infinity); const pad = (max - min) * 0.08 || 1;
  const W = 900, H = 300, PL = 10, PR = 190, PT = 14, PB = 28; const X = (i: number) => PL + (i / (n - 1)) * (W - PL - PR); const Y = (v: number) => PT + (1 - (v - min + pad) / (max - min + 2 * pad)) * (H - PT - PB);
  const i0 = Math.floor(t), f = t - i0;
  const tip = series.map((s) => { const a = s.v[i0], b = s.v[Math.min(n - 1, i0 + 1)]; const v = a == null ? null : b == null ? a : a + (b - a) * f; return { s, v }; });
  const lab = tip.map((x, k) => ({ k, y: x.v == null ? -99 : Y(x.v) })).sort((a, b) => a.y - b.y); for (let j = 1; j < lab.length; j++) lab[j].y = Math.max(lab[j].y, lab[j - 1].y + 18);
  const ly = Object.fromEntries(lab.map((x) => [x.k, x.y]));
  const k = Math.round(t);
  return (
    <div ref={ref}>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${label}: ${series.map((s) => { const v = [...s.v].reverse().find((x) => x != null); return `${s.name} ${v != null ? fmt(v, digits) : "sin dato"}`; }).join("; ")} en ${labels[n - 1]}`}>
          {base != null ? <><line x1={PL} x2={W - PR} y1={Y(base)} y2={Y(base)} stroke="var(--border)" strokeDasharray="4 4" /><text x={PL + 2} y={Y(base) - 5} fontSize="11.5" fill="var(--faint)">{fmt(base, 0)}</text></> : null}
          {series.map((s, si) => { const pts = s.v.map((v, i) => (v == null || i > i0 ? null : `${X(i).toFixed(1)},${Y(v).toFixed(1)}`)).filter(Boolean) as string[]; const tv = tip[si].v; if (tv != null && f > 0) pts.push(`${X(t).toFixed(1)},${Y(tv).toFixed(1)}`);
            return <polyline key={s.name} points={pts.join(" ")} fill="none" stroke={s.color} strokeWidth={si === 0 ? 3.4 : 2.2} strokeDasharray={s.dashed ? "6 5" : undefined} strokeLinejoin="round" strokeLinecap="round" />; })}
          {tip.map(({ s, v }, si) => (v == null ? null : <g key={s.name}><circle cx={X(t)} cy={Y(v)} r={si === 0 ? 6 : 4.5} fill={s.color} stroke="var(--surface)" strokeWidth={2} />
            <text x={X(t) + 10} y={ly[si] + 4} fontSize="13" fontWeight={si === 0 ? 800 : 600} fill={s.color}>{s.name.length > 16 ? s.name.slice(0, 15) + "…" : s.name} <tspan fill="var(--text)" fontFamily="ui-monospace,monospace">{fmt(v, digits)}{unit}</tspan></text></g>))}
          <text x={PL} y={H - 6} fontSize="12" fill="var(--faint)" fontFamily="ui-monospace,monospace">{labels[0]}</text>
          <text x={W - PR} y={H - 6} fontSize="12" fill="var(--faint)" textAnchor="end" fontFamily="ui-monospace,monospace">{labels[n - 1]}</text>
        </svg>
        <span aria-hidden="true" className="dv-bignum pointer-events-none absolute left-3 top-0 text-[30px] leading-none text-faint opacity-70 sm:text-[48px]">{labels[k]}</span>
      </div>
      <PlayBar t={t} n={n} playing={playing} toggle={toggle} seek={seek} label={labels[k]} color={series[0]?.color} />
    </div>
  );
}
