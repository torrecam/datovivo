"use client";
import { useId, useMemo } from "react";
import { PlayBar, useTimeline } from "../v9/timeline";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
import { SEC } from "@/lib/sectores";
const qLabel = (q: string) => `${q.slice(5)}.º trim. ${q.slice(0, 4)}`;

/** Río del empleo: ocupados por sector (EPA) como un stream graph que fluye trimestre a trimestre. */
export function Stream({ q, s, name, mini = false }: { q: string[]; s: (number | null)[][]; name: string; mini?: boolean }) {
  const n = q.length; const id = useId().replace(/:/g, "");
  const { t, playing, toggle, seek, ref } = useTimeline(n, { stepMs: mini ? 90 : 130, loop: mini });
  const W = 900, H = mini ? 300 : 380, PL = mini ? 6 : 10, PR = mini ? 6 : 190, PT = 16, PB = mini ? 10 : 34;
  const geo = useMemo(() => {
    const v = s.map((r) => r.map((x) => x ?? 0)); const tot = v.map((r) => r.reduce((a, b) => a + b, 0)); const max = Math.max(...tot);
    const X = (i: number) => PL + (i / (n - 1)) * (W - PL - PR); const K = (H - PT - PB) / max; const mid = PT + (H - PT - PB) / 2;
    const layers = SEC.map((_, k) => {
      const top = v.map((r, i) => mid - (tot[i] * K) / 2 + r.slice(0, k + 1).reduce((a, b) => a + b, 0) * K);
      const bot = v.map((r, i) => mid - (tot[i] * K) / 2 + r.slice(0, k).reduce((a, b) => a + b, 0) * K);
      const curve = (ys: number[], rev: boolean) => { const idx = [...ys.keys()]; if (rev) idx.reverse(); let d = ""; idx.forEach((i, j) => { if (j === 0) { d += `${rev ? "L" : "M"}${X(i).toFixed(1)},${ys[i].toFixed(1)}`; return; } const p = idx[j - 1]; const mx = (X(p) + X(i)) / 2; d += `C${mx.toFixed(1)},${ys[p].toFixed(1)} ${mx.toFixed(1)},${ys[i].toFixed(1)} ${X(i).toFixed(1)},${ys[i].toFixed(1)}`; }); return d; };
      return { d: curve(top, false) + curve(bot, true) + "Z", top, bot };
    });
    return { v, tot, X, layers };
  }, [s, n, H, PL, PR, PB]);
  const i0 = Math.floor(t), i1 = Math.min(n - 1, i0 + 1), f = t - i0; const cx = geo.X(0) + (t / (n - 1)) * (geo.X(n - 1) - geo.X(0));
  const val = (k: number) => geo.v[i0][k] + (geo.v[i1][k] - geo.v[i0][k]) * f; const total = geo.tot[i0] + (geo.tot[i1] - geo.tot[i0]) * f;
  const scrub = (e: React.PointerEvent<SVGSVGElement>) => { if (mini || e.pointerType === "touch" && e.buttons === 0) return; const r = e.currentTarget.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * W; seek(Math.max(0, Math.min(n - 1, ((x - geo.X(0)) / (geo.X(n - 1) - geo.X(0))) * (n - 1)))); };
  const lab = SEC.map((_, k) => ({ k, y: (geo.layers[k].top[i0] + geo.layers[k].bot[i0]) / 2 })).sort((a, b) => a.y - b.y); for (let j = 1; j < lab.length; j++) lab[j].y = Math.max(lab[j].y, lab[j - 1].y + 17);
  const labY = Object.fromEntries(lab.map((x) => [x.k, x.y]));
  const L = n - 1; const yrs = [...new Set(q.map((x) => x.slice(0, 4)))].filter((y, i) => i % 3 === 0);
  return (
    <div ref={ref}>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" onPointerMove={scrub}
          aria-label={`Ocupados por sector en ${name}, ${qLabel(q[0])} a ${qLabel(q[L])}: servicios ${n0.format(geo.v[L][3] * 1000)}, industria ${n0.format(geo.v[L][1] * 1000)}, construcción ${n0.format(geo.v[L][2] * 1000)} y agricultura ${n0.format(geo.v[L][0] * 1000)} en el último trimestre`}>
          <defs><clipPath id={`c${id}`}><rect x={0} y={0} width={cx} height={H} /></clipPath></defs>
          <g clipPath={`url(#c${id})`}>{geo.layers.map((l, k) => <path key={k} d={l.d} fill={SEC[k].c} opacity={0.88} />)}</g>
          {!mini ? yrs.map((y) => { const i = q.findIndex((x) => x.startsWith(y)); return <text key={y} x={geo.X(i)} y={H - 8} fontSize="12" fill="var(--faint)" textAnchor={i === 0 ? "start" : "middle"} fontFamily="ui-monospace,monospace">{y}</text>; }) : null}
          <line x1={cx} x2={cx} y1={PT - 6} y2={H - PB + 4} stroke="var(--text)" strokeOpacity={0.55} strokeDasharray="3 3" />
          {!mini ? SEC.map((sct, k) => { const yy = labY[k]; return <text key={sct.n} x={Math.min(cx + 8, W - PR + 8)} y={yy + 4} fontSize="13" fontWeight={700} fill={sct.c}>{sct.n} <tspan fill="var(--muted)" fontWeight={500} fontFamily="ui-monospace,monospace" fontSize="12">{n0.format(val(k) * 1000)}</tspan></text>; }) : null}
        </svg>
        <span aria-hidden="true" className={`dv-bignum pointer-events-none absolute leading-none text-faint opacity-60 ${mini ? "left-2 top-0 text-[30px]" : "bottom-12 right-[19%] text-[36px] sm:text-[60px]"}`}>{q[Math.round(t)].slice(0, 4)}</span>
      </div>
      {mini ? null : (
        <>
          <p className="mt-1 text-[14px]" aria-live="polite"><b className="dv-bignum text-[22px]">{n0.format(total * 1000)}</b> <span className="text-muted">ocupados en {name} · {qLabel(q[Math.round(t)])}</span></p>
          <PlayBar t={t} n={n} playing={playing} toggle={toggle} seek={seek} label={qLabel(q[Math.round(t)])} color="#22d3ee" />
        </>
      )}
    </div>
  );
}
