"use client";
import { useEffect, useRef, useState } from "react";

export type HuellaSet = { id: string; n: string; v: (number | null)[]; raw: string[] };
/** Radar de percentiles (0 = el más bajo de España, 100 = el más alto). El polígono se transforma al cambiar de comparación. */
export function Huella({ axes, me, others }: { axes: string[]; me: HuellaSet; others: HuellaSet[] }) {
  const [o, setO] = useState(0); const target = others[o];
  const [shape, setShape] = useState<number[]>(() => me.v.map(() => 0)); const [cmp, setCmp] = useState<number[]>(target.v.map((x) => x ?? 0));
  const cur = useRef({ a: me.v.map(() => 0), b: target.v.map((x) => x ?? 0) });
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const A = me.v.map((x) => x ?? 0), Bt = target.v.map((x) => x ?? 0); const a0 = cur.current.a, b0 = cur.current.b;
    if (reduce) { cur.current = { a: A, b: Bt }; setShape(A); setCmp(Bt); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (now: number) => { const p = Math.min(1, Math.max(0, now - t0) / 700); const e = 1 - Math.pow(1 - p, 3);
      const a = A.map((v, i) => a0[i] + (v - a0[i]) * e), b = Bt.map((v, i) => b0[i] + (v - b0[i]) * e); cur.current = { a, b }; setShape(a); setCmp(b);
      if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [me, target]);
  const C = 200, R = 140, n = axes.length;
  const pt = (i: number, v: number) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return [C + (R * v / 100) * Math.cos(a), C + (R * v / 100) * Math.sin(a)]; };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map((x) => x.toFixed(1)).join(",")).join(" ");
  return (
    <div className="grid items-center gap-4 md:grid-cols-[1fr_17rem]">
      <svg viewBox="-125 -4 650 408" className="mx-auto block h-auto w-full max-h-[min(78vh,40rem)]" role="img" aria-label={`Huella de ${me.n} frente a ${target.n}: ${axes.map((a, i) => `${a} ${me.v[i] ?? "sin dato"}`).join("; ")} (percentiles)`}>
        {[25, 50, 75, 100].map((r) => <polygon key={r} points={poly(axes.map(() => r))} fill="none" stroke={r === 50 ? "var(--faint)" : "var(--border)"} strokeDasharray={r === 50 ? "4 4" : undefined} />)}
        {axes.map((a, i) => { const [x, y] = pt(i, 100); const [lx, ly] = pt(i, 122); return <g key={a}><line x1={C} y1={C} x2={x} y2={y} stroke="var(--border)" /><text x={lx} y={ly + 4} textAnchor={Math.abs(lx - C) < 10 ? "middle" : lx > C ? "start" : "end"} fontSize="12.5" fill="var(--muted)">{a}</text></g>; })}
        <polygon points={poly(cmp)} fill="var(--series-b)" fillOpacity={0.14} stroke="var(--series-b)" strokeWidth={2} strokeDasharray="5 4" />
        <polygon points={poly(shape)} fill="#f43f5e" fillOpacity={0.3} stroke="#f43f5e" strokeWidth={2.6} strokeLinejoin="round" />
        {shape.map((v, i) => { const [x, y] = pt(i, v); return <circle key={i} cx={x} cy={y} r={4} fill="#f43f5e"><title>{`${axes[i]}: ${me.raw[i]} (percentil ${me.v[i] ?? "—"})`}</title></circle>; })}
      </svg>
      <div>
        <p className="text-[13px] text-muted">Comparar con</p>
        <div className="mt-1 flex flex-wrap gap-2">{others.map((x, i) => <button key={x.id} type="button" aria-pressed={i === o} onClick={() => setO(i)} className="dv-chip">{x.n}</button>)}</div>
        <ul className="mt-3 space-y-1 text-[13px]">
          {axes.map((a, i) => <li key={a} className="flex justify-between gap-2"><span className="text-muted">{a}</span><span className="tabular-nums"><b style={{ color: "#f43f5e" }}>{me.raw[i]}</b> <span className="text-faint">· {target.raw[i]}</span></span></li>)}
        </ul>
      </div>
    </div>
  );
}
