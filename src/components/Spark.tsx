/** Mini gráfico en SVG (servidor, sin JavaScript): línea con área o barras. Decorativo: la cifra va siempre en texto. */
export function Spark({ v, kind = "line", color, h = 48 }: { v: number[]; kind?: "line" | "bars"; color: string; h?: number }) {
  const a = v.filter((x) => Number.isFinite(x)); if (a.length < 2) return null;
  const W = 240, mn = kind === "bars" ? 0 : Math.min(...a), mx = Math.max(...a), r = mx - mn || 1;
  if (kind === "bars") {
    const bw = W / a.length;
    return (
      <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" aria-hidden="true" className="block w-full" style={{ height: h }}>
        {a.map((x, i) => <rect key={i} className="dv-grow" style={{ animationDelay: `${Math.round(i * (500 / a.length))}ms` }} x={i * bw} y={h - (x / mx) * h} width={Math.max(1, bw * 0.78)} height={(x / mx) * h} fill={color} opacity={0.35 + 0.65 * (i / a.length)} />)}
      </svg>
    );
  }
  const gid = `sp${color.replace(/[^a-z0-9]/gi, "")}${a.length}${Math.round(a[0] * 10)}`;
  const pts = a.map((x, i) => [(i / (a.length - 1)) * W, h - 3 - ((x - mn) / r) * (h - 6)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
  return (
    <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" aria-hidden="true" className="dv-wipe block w-full" style={{ height: h }}>
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.32} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
      <path d={`${d}L${W} ${h}L0 ${h}Z`} fill={`url(#${gid})`} />
      <path d={d} fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
