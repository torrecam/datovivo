const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const cnt = (v: number | null | undefined) => (v == null ? "—" : v < 0 ? "<5" : n0.format(v));
/** Barras horizontales simples (desgloses del paro). */
export function Bars({ title, items, color = "var(--accent)" }: { title: string; items: { label: string; v: number }[]; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.v));
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((i) => (
          <li key={i.label} className="grid grid-cols-[minmax(0,9rem)_1fr_3.5rem] items-center gap-2 text-[13.5px]">
            <span className="truncate text-muted">{i.label}</span>
            <span className="h-2.5 rounded-full bg-surface-2" aria-hidden="true"><i className="dv-barx block h-full rounded-full" style={{ width: `${(Math.max(0, i.v) / max) * 100}%`, background: color }} /></span>
            <span className="text-right tabular-nums">{cnt(i.v)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
/** Una barra por verano (días de 35 °C o más), coloreada de amarillo a rojo. */
export function HeatStripes({ series, first, label }: { series: number[]; first: number; label: string }) {
  const W = 1000, H = 150, n = series.length, bw = W / n, mx = Math.max(10, ...series);
  const col = (v: number) => (v === 0 ? "var(--surface-2)" : v < 5 ? "#fde68a" : v < 15 ? "#fbbf24" : v < 30 ? "#f97316" : v < 50 ? "#dc2626" : "#991b1b");
  const ticks = [first, first + 20, first + 40, first + n - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H + 22}`} className="mt-2 w-full" role="img" aria-label={label}>
      {series.map((v, i) => <rect key={i} className="dv-grow" style={{ animationDelay: `${Math.round(i * (700 / n))}ms` }} x={i * bw + 1} width={bw - 2} y={H - Math.max(2, (v / mx) * H)} height={Math.max(2, (v / mx) * H)} rx={2} fill={col(v)}><title>{`${first + i}: ${v} días`}</title></rect>)}
      {ticks.map((y, k) => <text key={y} x={k === 0 ? 0 : k === ticks.length - 1 ? W : (y - first + 0.5) * bw} y={H + 18} fontSize="13" fill="var(--faint)" textAnchor={k === 0 ? "start" : k === ticks.length - 1 ? "end" : "middle"} fontFamily="ui-monospace,monospace">{y}</text>)}
    </svg>
  );
}
