"use client";
import { useEffect, useRef, useState } from "react";

export type Chapter = { key: string; kicker: string; title: string; unit: string; labels: string[]; v: (number | null)[]; color: string; digits?: number; note: string };
const fmt = (v: number, d = 0) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" }).format(v);

/** Progreso de desplazamiento (0→1) de un elemento al cruzar la pantalla: la gráfica se dibuja al ritmo del scroll. */
function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [p, setP] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setP(1); return; }
    let raf = 0; const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(), vh = window.innerHeight; setP(Math.max(0, Math.min(1, (vh * 0.92 - r.top) / (vh * 0.62)))); }); };
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return { ref, p };
}

function ChapterView({ c, i, dot }: { c: Chapter; i: number; dot: boolean }) {
  const { ref, p } = useScrollProgress<HTMLLIElement>();
  const pts = c.v.map((v, k) => [k, v] as const).filter((x): x is readonly [number, number] => x[1] != null);
  if (pts.length < 2) return null;
  const W = 560, H = 190, P = 10; const min = Math.min(...pts.map((x) => x[1])), max = Math.max(...pts.map((x) => x[1])); const span = max - min || 1;
  const X = (k: number) => P + (k / (c.v.length - 1)) * (W - 2 * P), Y = (v: number) => H - P - ((v - min) / span) * (H - 2 * P - 14);
  const reach = p * (pts.length - 1); const j = Math.floor(reach), f = reach - j; const a = pts[j], b = pts[Math.min(pts.length - 1, j + 1)];
  const cur = { k: a[0] + (b[0] - a[0]) * f, v: a[1] + (b[1] - a[1]) * f };
  const d = [...pts.slice(0, j + 1), [cur.k, cur.v] as const].map(([k, v], n) => `${n ? "L" : "M"}${X(k).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const area = `${d}L${X(cur.k).toFixed(1)},${H - P}L${X(pts[0][0]).toFixed(1)},${H - P}Z`;
  const first = pts[0][1], ch = (cur.v / first - 1) * 100; const lab = c.labels[Math.round(cur.k)];
  return (
    <li ref={ref} className="dv-scrollin relative grid gap-4 rounded-3xl border border-border bg-surface/70 p-4 sm:grid-cols-[13rem_1fr] sm:p-5" style={{ "--c": c.color } as React.CSSProperties}>
      {dot ? <span aria-hidden="true" className="absolute -left-[1.6rem] top-6 hidden h-3.5 w-3.5 rounded-full sm:block" style={{ background: c.color, boxShadow: `0 0 0 5px color-mix(in srgb, ${c.color} 25%, transparent)` }} /> : null}
      <div>
        <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: c.color }}>{i + 1} · {c.kicker}</p>
        <h3 className="font-display mt-1 text-xl font-bold leading-tight">{c.title}</h3>
        <p className="dv-bignum mt-2 text-[34px] leading-none">{fmt(cur.v, c.digits)}<small className="ml-1 text-[14px] font-semibold text-muted">{c.unit}</small></p>
        <p className="mt-1 text-[13px] text-muted">{lab} · <b className={ch >= 0 ? "text-ok" : "text-danger"}>{ch >= 0 ? "+" : "−"}{fmt(Math.abs(ch))} %</b> desde {c.labels[pts[0][0]]}</p>
        <p className="mt-2 text-[13.5px]">{c.note}</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full self-center" role="img" aria-label={`${c.title}: de ${fmt(first, c.digits)} ${c.unit} (${c.labels[pts[0][0]]}) a ${fmt(pts.at(-1)![1], c.digits)} ${c.unit} (${c.labels[pts.at(-1)![0]]})`}>
        <path d={area} fill={c.color} opacity={0.14} />
        <path d={d} fill="none" stroke={c.color} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={X(cur.k)} cy={Y(cur.v)} r={6} fill={c.color} stroke="var(--surface)" strokeWidth={2} />
        <text x={P} y={H - 1} fontSize="11.5" fill="var(--faint)" fontFamily="ui-monospace,monospace">{c.labels[0]}</text>
        <text x={W - P} y={H - 1} fontSize="11.5" fill="var(--faint)" textAnchor="end" fontFamily="ui-monospace,monospace">{c.labels.at(-1)}</text>
      </svg>
    </li>
  );
}

/** Línea de vida de un municipio: capítulos que se dibujan a medida que bajas (scrollytelling). */
export function LifeLine({ chapters, grid = false, start = 0 }: { chapters: Chapter[]; grid?: boolean; start?: number }) {
  return <ol className={grid ? "grid gap-4 xl:grid-cols-2" : "relative space-y-4 sm:ml-6 sm:border-l sm:border-dashed sm:border-border sm:pl-5"}>{chapters.map((c, i) => <ChapterView key={c.key} c={c} i={i + start} dot={!grid} />)}</ol>;
}
