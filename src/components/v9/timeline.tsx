"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Reloj de animación con requestAnimationFrame: t continuo de 0 a n-1 (60 fps), play/pausa y arrastre.
 *  Arranca solo al entrar en pantalla; con «reducir movimiento» se queda en el último fotograma. */
export function useTimeline(n: number, { stepMs = 600, autoplay = true, loop = false }: { stepMs?: number; autoplay?: boolean; loop?: boolean } = {}) {
  const [t, setT] = useState(n - 1); const [playing, setPlaying] = useState(false); const [vis, setVis] = useState(true);
  const ref = useRef<HTMLDivElement>(null); const tRef = useRef(n - 1); const started = useRef(false);
  const set = useCallback((v: number) => { const c = Math.max(0, Math.min(n - 1, Number.isFinite(v) ? v : n - 1)); tRef.current = c; setT(c); }, [n]);
  useEffect(() => {
    if (!playing || !vis) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const nt = Math.min(n - 1, tRef.current + Math.max(0, now - last) / stepMs); last = now; set(nt);
      if (nt >= n - 1) { if (loop) { raf = window.setTimeout(() => { set(0); last = performance.now(); raf = requestAnimationFrame(tick); }, 1800) as unknown as number; return; } setPlaying(false); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); clearTimeout(raf); };
  }, [playing, vis, n, stepMs, set, loop]);
  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Arranca al entrar en pantalla y se detiene (sin perder el punto) cuando sale: nada se anima fuera de la vista.
    const io = new IntersectionObserver(([e]) => { setVis(e.isIntersecting); if (autoplay && !reduce && e.intersectionRatio >= 0.3 && !started.current) { started.current = true; set(0); setPlaying(true); } }, { threshold: [0, 0.3, 0.6] });
    io.observe(ref.current); return () => io.disconnect();
  }, [autoplay, set]);
  const toggle = () => { if (!playing && tRef.current >= n - 1) set(0); setPlaying((p) => !p); };
  const seek = (v: number) => { setPlaying(false); set(v); };
  return { t, playing, toggle, seek, ref };
}

export function PlayBar({ t, n, playing, toggle, seek, label, color = "var(--accent)" }: { t: number; n: number; playing: boolean; toggle: () => void; seek: (v: number) => void; label: string; color?: string }) {
  return (
    <div className="mt-3 flex items-center gap-3">
      <button type="button" onClick={toggle} className="dv-chip dv-chip-lg shrink-0" aria-label={playing ? "Pausar la animación" : "Reproducir la animación"}>{playing ? "⏸ Pausa" : "▶ Play"}</button>
      <input type="range" min={0} max={n - 1} step={0.01} value={t} onChange={(e) => seek(+e.target.value)} aria-label={label} aria-valuetext={label} className="w-full" style={{ accentColor: color }} />
    </div>
  );
}
export const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
