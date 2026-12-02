/** Mini gráfico en SVG (servidor, sin JavaScript): línea con área o barras. Decorativo: la cifra va siempre en texto. */
export function Spark({ v, kind = "line", color, h = 48 }: { v: number[]; kind?: "line" | "bars"; color: string; h?: number }) {
  const a = v.filter((x) => Number.isFinite(x)); if (a.length < 2) return null;
  const W = 240, mn = kind === "bars" ? 0 : Math.min(...a), mx = Math.max(...a), r = mx - mn || 1;
  if (kind === "bars") {
    const bw = W / a.length;
    return (
      <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" aria-hidden="true" className="block w-full" style={{ height: h }}>
        {a.map((x, i) => <rect key={i} x={i * bw} y={h - (x / mx) * h} width={Math.max(1, bw * 0.78)} height={(x / mx) * h} fill={color} opacity={0.35 + 0.65 * (i / a.length)} />)}
      </svg>
    );
  }
  const pts = a.map((x, i) => [(i / (a.length - 1)) * W, h - 3 - ((x - mn) / r) * (h - 6)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
  return (
    <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" aria-hidden="true" className="block w-full" style={{ height: h }}>
      <path d={`${d}L${W} ${h}L0 ${h}Z`} fill={color} opacity={0.14} />
      <path d={d} fill="none" stroke={color} strokeWidth={2.2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
