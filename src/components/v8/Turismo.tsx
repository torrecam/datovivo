import type { TurPoint } from "@/lib/cruces/v8-data";
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const VT = "#f43f5e", RENT = "var(--series-a)";
const tx = (k: string) => +k.slice(0, 4) + (+k.slice(5, 7) - 1) / 12; // "2020-08" → 2020,58

/** Dos series en el mismo eje temporal: viviendas turísticas (barras, semestral) y alquiler mediano (línea, anual). */
export function DualSeries({ periods, vt, rent, name }: { periods: string[]; vt: (number | null)[]; rent: Record<string, number>; name: string }) {
  const W = 760, H = 250, L = 48, Rr = 52, T = 14, B = 26;
  const ry = Object.keys(rent).sort(); const x0 = Math.min(+ry[0], 2020), x1 = Math.max(tx(periods.at(-1)!) + 0.4, +ry.at(-1)! + 1);
  const X = (t: number) => L + ((t - x0) / (x1 - x0)) * (W - L - Rr);
  const vmax = Math.max(1, ...vt.filter((v): v is number => v != null)) * 1.12;
  const rv = ry.map((y) => rent[y]); const rmin = Math.min(...rv) * 0.92, rmax = Math.max(...rv) * 1.05;
  const Yv = (v: number) => H - B - (v / vmax) * (H - B - T), Yr = (v: number) => H - B - ((v - rmin) / (rmax - rmin)) * (H - B - T);
  const line = ry.map((y, i) => `${i ? "L" : "M"}${X(+y + 0.5).toFixed(1)},${Yr(rent[y]).toFixed(1)}`).join("");
  const ticks = []; for (let y = Math.ceil(x0); y <= x1; y += x1 - x0 > 10 ? 3 : 1) ticks.push(y);
  const bw = Math.max(5, (X(2021) - X(2020)) / 4 - 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${name}: viviendas turísticas por semestre y alquiler mediano por año`}>
      {ticks.map((y) => <g key={y}><line x1={X(y)} x2={X(y)} y1={T} y2={H - B} stroke="var(--border)" strokeDasharray="2 4" /><text x={X(y)} y={H - 8} fontSize="11" textAnchor="middle" fill="var(--faint)" fontFamily="ui-monospace,monospace">{y}</text></g>)}
      {periods.map((p, i) => vt[i] == null ? null : (
        <rect key={p} className="dv-grow" style={{ animationDelay: `${i * 40}ms` }} x={X(tx(p)) - bw / 2} y={Yv(vt[i]!)} width={bw} height={H - B - Yv(vt[i]!)} rx={2.5} fill={VT} opacity={0.85}><title>{`${p}: ${n0.format(vt[i]!)} viviendas turísticas`}</title></rect>
      ))}
      <path d={line} pathLength={1} className="dv-draw" fill="none" stroke={RENT} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      {ry.map((y) => <circle key={y} cx={X(+y + 0.5)} cy={Yr(rent[y])} r={3.2} fill={RENT}><title>{`${y}: ${n0.format(rent[y])} €/mes`}</title></circle>)}
      <text x={L - 6} y={T + 8} fontSize="11" textAnchor="end" fill={VT} fontWeight={700}>{n0.format(vmax / 1.12)}</text>
      <text x={L - 6} y={H - B} fontSize="11" textAnchor="end" fill={VT} fontWeight={700}>0</text>
      <text x={W - Rr + 6} y={Yr(rv.at(-1)!) + 4} fontSize="11.5" fill={RENT} fontWeight={800}>{n0.format(rv.at(-1)!)} €</text>
      <text x={X(+ry[0] + 0.5)} y={Yr(rv[0]) - 9} fontSize="11" textAnchor="middle" fill={RENT}>{n0.format(rv[0])} €</text>
    </svg>
  );
}

/** Nube: cada punto, un municipio. x = cambio de viviendas turísticas; y = cambio del alquiler. */
export function TurScatter({ pts, hl, prov, label, from, to }: { pts: TurPoint[]; hl: string; prov: string; label: string; from: string; to: string }) {
  const W = 760, H = 380, L = 44, R = 14, T = 14, B = 34;
  const xs = [-60, 160], ys = [-20, 60];
  const cl = (v: number, [a, b]: number[]) => Math.max(a, Math.min(b, v));
  const X = (v: number) => L + ((cl(v, xs) - xs[0]) / (xs[1] - xs[0])) * (W - L - R), Y = (v: number) => H - B - ((cl(v, ys) - ys[0]) / (ys[1] - ys[0])) * (H - B - T);
  const back = pts.filter((p) => p.p !== prov && p.vt1 >= 50), mine = pts.filter((p) => p.p === prov && p.c !== hl), me = pts.find((p) => p.c === hl);
  const r = (p: TurPoint) => Math.max(2.5, Math.min(14, Math.sqrt(p.vt1) / 3.2));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={label}>
      {[-50, 0, 50, 100, 150].map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={T} y2={H - B} stroke={v === 0 ? "var(--faint)" : "var(--border)"} strokeDasharray={v === 0 ? undefined : "2 4"} /><text x={X(v)} y={H - B + 16} fontSize="11" textAnchor="middle" fill="var(--faint)" fontFamily="ui-monospace,monospace">{v > 0 ? "+" : ""}{v}%</text></g>)}
      {[-20, 0, 20, 40, 60].map((v) => <g key={v}><line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? "var(--faint)" : "var(--border)"} strokeDasharray={v === 0 ? undefined : "2 4"} /><text x={L - 6} y={Y(v) + 4} fontSize="11" textAnchor="end" fill="var(--faint)" fontFamily="ui-monospace,monospace">{v > 0 ? "+" : ""}{v}%</text></g>)}
      <text x={W - R} y={H - 4} fontSize="11.5" textAnchor="end" fill={VT} fontWeight={700}>viviendas turísticas {from.slice(0, 4)}→{to.slice(0, 4)} →</text>
      <text x={L + 4} y={T + 10} fontSize="11.5" fill="var(--series-a)" fontWeight={700}>↑ alquiler</text>
      <g opacity={0.28}>{back.map((p) => <circle key={p.c} cx={X(p.dv)} cy={Y(p.dr)} r={r(p)} fill="var(--faint)"><title>{`${p.n}: ${p.dv >= 0 ? "+" : ""}${n0.format(p.dv)} % VT, ${p.dr >= 0 ? "+" : ""}${n0.format(p.dr)} % alquiler`}</title></circle>)}</g>
      <g className="dv-stagger">{mine.map((p) => <circle key={p.c} cx={X(p.dv)} cy={Y(p.dr)} r={r(p)} fill={VT} fillOpacity={0.55} stroke={VT}><title>{`${p.n}: ${p.dv >= 0 ? "+" : ""}${n0.format(p.dv)} % VT, ${p.dr >= 0 ? "+" : ""}${n0.format(p.dr)} % alquiler`}</title></circle>)}</g>
      {me ? <g><circle cx={X(me.dv)} cy={Y(me.dr)} r={r(me) + 4} fill="none" stroke="var(--text)" strokeWidth={2.2} className="dv-pulse" /><circle cx={X(me.dv)} cy={Y(me.dr)} r={r(me)} fill={VT} /><text x={X(me.dv) + r(me) + 7} y={Y(me.dr) + 4} fontSize="13" fontWeight={800} fill="var(--text)" paintOrder="stroke" stroke="var(--surface)" strokeWidth={4}>{me.n}</text></g> : null}
    </svg>
  );
}
