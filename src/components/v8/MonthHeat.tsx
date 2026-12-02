const MES = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 });
const col = (v: number) => (v < 88 ? "#1e5a7a" : v < 96 ? "#0f8f86" : v < 104 ? "#64748b" : v < 112 ? "#f2b84b" : v < 120 ? "#f97316" : "#e11d48");

/** Año × mes: ventas del comercio minorista de la comunidad, mes frente a la media de su año (=100). */
export function MonthHeat({ m, from, label }: { m: Record<string, number>; from: number; label: string }) {
  const years = [...new Set(Object.keys(m).map((k) => +k.slice(0, 4)))].filter((y) => y >= from).sort();
  const full = (y: number) => MES.every((_, i) => m[`${y}-${String(i + 1).padStart(2, "0")}`] != null);
  const mean = (y: number) => { const a = MES.map((_, i) => m[`${y}-${String(i + 1).padStart(2, "0")}`]).filter((x) => x != null) as number[]; return a.reduce((s, x) => s + x, 0) / a.length; };
  const C = 30, R = 18, L = 40, W = L + 12 * C, H = 16 + years.length * R;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="dv-wipe block h-auto w-full max-w-[640px]" role="img" aria-label={label}>
      {MES.map((t, i) => <text key={i} x={L + i * C + C / 2 - 2} y={11} fontSize="10" textAnchor="middle" fill="var(--faint)" fontFamily="ui-monospace,monospace">{t}</text>)}
      {years.map((y, r) => {
        const base = full(y) ? mean(y) : full(y - 1) ? mean(y - 1) : mean(y);
        return (
          <g key={y}>
            <text x={0} y={16 + r * R + 12} fontSize="10.5" fill="var(--faint)" fontFamily="ui-monospace,monospace">{y}</text>
            {MES.map((_, i) => { const v = m[`${y}-${String(i + 1).padStart(2, "0")}`]; if (v == null) return null; const x = (v / base) * 100;
              return <rect key={i} x={L + i * C} y={16 + r * R} width={C - 3} height={R - 3} rx={3} fill={col(x)}><title>{`${MES[i]} ${y}: ${n0.format(x)} (media del año = 100)`}</title></rect>; })}
          </g>
        );
      })}
    </svg>
  );
}
