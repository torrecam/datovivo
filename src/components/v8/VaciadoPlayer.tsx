"use client";
import { useEffect, useRef, useState } from "react";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
/** Animación año a año del padrón: cifra, 100 puntos (= máximo histórico) que se apagan y la curva que se dibuja. */
export function VaciadoPlayer({ years, pop, name }: { years: number[]; pop: (number | null)[]; name: string }) {
  const Y = years.filter((_, i) => pop[i] != null); const P = pop.filter((v): v is number => v != null);
  const [i, setI] = useState(P.length - 1); const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLDivElement>(null); const started = useRef(false);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((k) => { if (k >= P.length - 1) { setPlaying(false); return k; } return k + 1; }), 260);
    return () => clearInterval(t);
  }, [playing, P.length]);
  useEffect(() => { // arranca sola la primera vez que entra en pantalla (salvo «reducir movimiento»)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window) || !ref.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started.current) { started.current = true; setI(0); setPlaying(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(ref.current); return () => io.disconnect();
  }, []);
  if (P.length < 2) return null;
  const peak = Math.max(...P), pk = P.indexOf(peak), cur = P[i];
  const on = Math.round((cur / peak) * 100);
  const d0 = (cur / P[0] - 1) * 100; const lost = cur < peak;
  const W = 520, H = 170, L = 4, R = 4, T = 10, B = 22;
  const mn = Math.min(...P) * 0.96, mx = peak * 1.02;
  const X = (k: number) => L + ((Y[k] - Y[0]) / (Y.at(-1)! - Y[0])) * (W - L - R), Yp = (v: number) => H - B - ((v - mn) / (mx - mn)) * (H - B - T);
  const path = P.slice(0, i + 1).map((v, k) => `${k ? "L" : "M"}${X(k).toFixed(1)},${Yp(v).toFixed(1)}`).join("");
  const area = `${path}L${X(i).toFixed(1)},${H - B}L${X(0).toFixed(1)},${H - B}Z`;
  const tone = d0 < -1 ? "var(--danger)" : d0 > 1 ? "var(--ok)" : "var(--muted)";
  return (
    <div ref={ref} className="grid items-center gap-5 md:grid-cols-[auto_1fr]">
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 200 200" className="h-36 w-36 shrink-0 sm:h-40 sm:w-40" role="img" aria-label={`${on} de 100 puntos encendidos: población de ${Y[i]} frente al máximo de ${Y[pk]}`}>
          {Array.from({ length: 100 }, (_, k) => <circle key={k} className="dv-dot" data-off={k >= on ? "1" : "0"} cx={10 + (k % 10) * 20} cy={10 + Math.floor(k / 10) * 20} r={7} fill={k >= on ? "var(--faint)" : "#f43f5e"} />)}
        </svg>
        <div className="min-w-0">
          <span className="dv-bignum block text-[44px] leading-none tabular-nums sm:text-[56px]">{Y[i]}</span>
          <span className="mt-1 block text-[22px] font-bold tabular-nums">{n0.format(cur)} <small className="text-[13px] font-semibold text-muted">hab.</small></span>
          <span className="mt-1 block text-[13.5px] font-bold" style={{ color: tone }}>{d0 >= 0 ? "+" : "−"}{n0.format(Math.abs(Math.round(d0)))} % desde {Y[0]}</span>
          <span className="block text-[12.5px] text-muted">{lost ? `${100 - on} de cada 100 vecinos del máximo (${Y[pk]}) ya no están` : "máximo histórico"}</span>
        </div>
      </div>
      <div className="min-w-0">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Población de ${name} de ${Y[0]} a ${Y.at(-1)}`}>
          <path d={area} fill="#f43f5e" opacity={0.14} />
          <path d={path} fill="none" stroke="#f43f5e" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
          <line x1={X(pk)} x2={X(pk)} y1={T} y2={H - B} stroke="var(--border)" strokeDasharray="3 4" />
          <circle cx={X(i)} cy={Yp(cur)} r={5} fill="#f43f5e" stroke="var(--surface)" strokeWidth={2} />
          {[0, Math.floor((Y.length - 1) / 2), Y.length - 1].map((k, j) => <text key={k} x={X(k)} y={H - 6} fontSize="11" textAnchor={j === 0 ? "start" : j === 2 ? "end" : "middle"} fill="var(--faint)" fontFamily="ui-monospace,monospace">{Y[k]}</text>)}
        </svg>
        <div className="mt-2 flex items-center gap-3">
          <button type="button" onClick={() => { if (i >= P.length - 1) setI(0); setPlaying((p) => !p); }} className="dv-chip dv-chip-lg" aria-label={playing ? "Pausar" : "Reproducir año a año"}>{playing ? "⏸ Pausa" : "▶ Año a año"}</button>
          <input type="range" min={0} max={P.length - 1} value={i} onChange={(e) => { setPlaying(false); setI(+e.target.value); }} aria-label="Año" aria-valuetext={String(Y[i])} className="w-full accent-[#f43f5e]" />
        </div>
      </div>
    </div>
  );
}
