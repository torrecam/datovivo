"use client";
import { PlayBar, useTimeline } from "../v9/timeline";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const heat = (t: number) => { const st = [[254, 240, 138], [251, 191, 36], [249, 115, 22], [220, 38, 38], [153, 27, 27]]; const x = Math.max(0, Math.min(1, t)) * 4; const i = Math.min(3, Math.floor(x)); const f = x - i; return `rgb(${st[i].map((c, k) => Math.round(c + (st[i + 1][k] - c) * f)).join(",")})`; };

/** El calor sube: días de 35 °C o más cada año, que van apareciendo de 1961 a hoy, con la media de los 30 años anteriores. */
export function HeatRise({ series, first, cap, mini = false }: { series: number[]; first: number; cap: string; mini?: boolean }) {
  const n = series.length; const { t, playing, toggle, seek, ref } = useTimeline(n, { stepMs: mini ? 110 : 150, loop: mini });
  const max = Math.max(10, ...series); const W = 900, H = mini ? 260 : 300, P = 8, B = mini ? 8 : 26, bw = (W - 2 * P) / n;
  const k = Math.round(t); const rec = series.indexOf(Math.max(...series));
  const mean = series.map((_, i) => (i >= 29 ? series.slice(i - 29, i + 1).reduce((a, b) => a + b, 0) / 30 : null));
  const Y = (v: number) => H - B - (v / max) * (H - B - 24);
  const ml = mean.map((v, i) => (v == null || i > t ? null : `${P + i * bw + bw / 2},${Y(v).toFixed(1)}`)).filter(Boolean).join(" ");
  return (
    <div ref={ref}>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Días con máxima de 35 °C o más en ${cap} cada año de ${first} a ${first + n - 1}; récord: ${n0.format(series[rec])} días en ${first + rec}`}>
          {series.map((v, i) => { const on = i <= t; const g = on ? Math.min(1, t - i + 1) : 0; const h = (H - B - Y(v)) * g; return <rect key={i} x={P + i * bw + 0.5} y={H - B - h} width={Math.max(1, bw - 1.5)} height={h} rx={2} fill={heat(v / max)} opacity={i === k ? 1 : 0.85} />; })}
          {ml ? <polyline points={ml} fill="none" stroke="var(--text)" strokeWidth={2} strokeDasharray="5 4" opacity={0.7} /> : null}
          {!mini ? [1961, 1980, 2000, 2020].filter((y) => y >= first && y < first + n).map((y) => <text key={y} x={P + (y - first) * bw} y={H - 6} fontSize="12" fill="var(--faint)" fontFamily="ui-monospace,monospace">{y}</text>) : null}
          {t >= rec && !mini ? <text x={Math.min(W - 120, P + rec * bw)} y={Y(series[rec]) - 8} fontSize="12.5" fontWeight={700} fill="#dc2626">récord {first + rec}</text> : null}
        </svg>
        <div aria-hidden="true" className="pointer-events-none absolute left-3 top-1">
          <span className={`dv-bignum block leading-none text-faint opacity-70 ${mini ? "text-[30px]" : "text-[44px] sm:text-[72px]"}`}>{first + k}</span>
          <span className="text-[13px] font-bold" style={{ color: heat(series[k] / max) }}>{n0.format(series[k])} días ≥ 35 °C</span>
        </div>
      </div>
      {mini ? null : (
        <>
          <p className="mt-1 text-[13px] text-muted">Línea discontinua: media de los 30 años anteriores{mean[k] != null ? ` (${n1.format(mean[k]!)} días en ${first + k})` : ""}.</p>
          <PlayBar t={t} n={n} playing={playing} toggle={toggle} seek={seek} label={`Año ${first + k}`} color="#ef4444" />
        </>
      )}
    </div>
  );
}
