"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { PyramidData } from "@/lib/viz/data";
import { f0, f1, fM } from "./fmt";
import { ShareButton, syncUrl } from "./ShareButton";

const GENS = [
  { k: "Anteriores a 1946", a: 0, b: 1945, c: "#8794a8" },
  { k: "Baby boomers (1946–64)", a: 1946, b: 1964, c: "#f59e0b" },
  { k: "Generación X (1965–80)", a: 1965, b: 1980, c: "#f43f5e" },
  { k: "Millennials (1981–96)", a: 1981, b: 1996, c: "#14b8a6" },
  { k: "Generación Z (1997–2012)", a: 1997, b: 2012, c: "#6366f1" },
  { k: "Alfa y siguientes (2013→)", a: 2013, b: 9999, c: "#c084fc" },
];
const genOf = (by: number) => GENS.findIndex((g) => by >= g.a && by <= g.b);
const W = 1000, H = 530, CX = 500, PT = 28, PB = 34, HALF = 440;
const ROW = (H - PT - PB) / 101;

type Props = { data: PyramidData; variant?: "full" | "hero"; projUntil?: number };

export function Pyramid({ data, variant = "full", projUntil }: Props) {
  const { years, obsLast } = data;
  const Y0 = years[0], Y1 = variant === "hero" ? obsLast : years[years.length - 1];
  const yi = useCallback((y: number) => years.indexOf(y), [years]);
  const MAX = useMemo(() => Math.ceil(Math.max(...data.men.flat(), ...data.women.flat()) / 50000) * 50000, [data]);
  const [cur, setCur] = useState(obsLast);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<"gen" | "sex">("gen");
  const [ghost, setGhost] = useState(true);
  const [by, setBy] = useState(1990);
  const [byTxt, setByTxt] = useState("1990");
  const raf = useRef<number | null>(null);
  const started = useRef(false);
  const wrap = useRef<HTMLDivElement>(null);

  // estado inicial desde la URL (?y=2050&nac=1990) en la página completa
  useEffect(() => {
    if (variant !== "full") return;
    const q = new URLSearchParams(window.location.search);
    const y = Number(q.get("y")); if (y >= Y0 && y <= Y1) setCur(y);
    const n = Number(q.get("nac")); if (n > 1900 && n < 2080) { setBy(n); setByTxt(String(n)); }
    setReady(true);
  }, [variant, Y0, Y1]);
  const [ready, setReady] = useState(false);
  const yrNow = Math.round(Math.min(Math.max(cur, Y0), Y1));
  useEffect(() => { if (variant === "full" && ready && !playing) syncUrl({ y: yrNow === obsLast ? null : yrNow }); }, [variant, ready, playing, yrNow, obsLast]);

  const play = useCallback((from?: number) => {
    let c = from ?? cur; if (c >= Y1 - 0.05) c = Y0;
    setCur(c); setPlaying(true);
    let last = performance.now();
    const speed = variant === "hero" ? 5.5 : 4.5;
    const tick = (t: number) => {
      const dt = (t - last) / 1000; last = t; c += dt * speed;
      if (c >= Y1) { setCur(Y1); setPlaying(false); raf.current = null; return; }
      setCur(c); raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [cur, Y0, Y1, variant]);
  const stop = useCallback(() => { if (raf.current) cancelAnimationFrame(raf.current); raf.current = null; setPlaying(false); }, []);
  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  // portada: reproducir una vez al entrar en pantalla (salvo movimiento reducido)
  useEffect(() => {
    if (variant !== "hero" || !wrap.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting && !started.current) { started.current = true; play(Y0); }
    }, { threshold: 0.35 });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [variant, play, Y0]);

  const row = useCallback((y: number, a: number, sex: "m" | "w") => {
    const f = Math.floor(y), t = y - f, i = yi(Math.min(f, years[years.length - 1])), j = Math.min(i + 1, years.length - 1);
    const arr = sex === "m" ? data.men : data.women;
    return arr[i][a] * (1 - t) + arr[j][a] * t;
  }, [data, yi, years]);

  const y = Math.min(Math.max(cur, Y0), Y1), yr = Math.round(y);
  const proj = yr > obsLast;
  const stats = useMemo(() => {
    let tot = 0, ageSum = 0, u16 = 0, o65 = 0; const g = new Array(GENS.length).fill(0);
    for (let a = 0; a <= 100; a++) {
      const t = row(y, a, "m") + row(y, a, "w"); tot += t; ageSum += (a + 0.5) * t; g[genOf(yr - a)] += t;
      if (a < 16) u16 += t; if (a >= 65) o65 += t;
    }
    return { tot, mean: ageSum / tot, u16, o65, g };
  }, [y, yr, row]);

  const ghostPath = useMemo(() => {
    const i = yi(obsLast);
    const side = (arr: number[], s: number) => "M" + arr.map((v, a) => `${(CX + s * (v / MAX) * HALF).toFixed(1)},${(H - PB - (a + 0.5) * ROW).toFixed(1)}`).join("L");
    return side(data.men[i], -1) + side(data.women[i], 1);
  }, [data, yi, obsLast, MAX]);

  // hito: primer año en que los mayores de 65 superan a los menores de 16
  const hito = useMemo(() => {
    for (let i = 0; i < years.length; i++) {
      const t = data.men[i].map((v, a) => v + data.women[i][a]);
      if (t.slice(65).reduce((s, v) => s + v, 0) > t.slice(0, 16).reduce((s, v) => s + v, 0)) return years[i];
    }
    return null;
  }, [data, years]);

  const age = yr - by;
  const you = useMemo(() => {
    if (age < 0 || age > 100) return null;
    const i = yi(yr); if (i < 0) return null;
    const n = data.men[i][age] + data.women[i][age];
    const rank = data.men[i].filter((v, a) => v + data.women[i][a] > n).length + 1;
    return { n, rank };
  }, [age, yr, yi, data]);

  const pct = (v: number) => ((v - Y0) / (Y1 - Y0)) * 100;
  const ticks = (variant === "hero" ? [1971, 1990, 2010, obsLast] : [1971, 1990, 2010, obsLast, 2050, Y1]).filter((t) => t >= Y0 && t <= Y1);
  const mm = (v: number) => (v / MAX) * HALF;

  return (
    <div ref={wrap}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <span className={`dv-bignum dv-year leading-[.85] ${variant === "hero" ? "text-6xl sm:text-8xl" : "text-7xl sm:text-9xl"}`} aria-live="polite">{yr}</span>
          <span className="dv-pill" style={{ color: proj ? "var(--viz-warm)" : "var(--accent)" }}>{proj ? "proyección INE" : "dato observado"}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="dv-play" onClick={() => (playing ? stop() : play())} aria-label={playing ? "Pausar la animación" : `Reproducir de ${Y0} a ${Y1}`}>{playing ? "❚❚ Pausa" : "▶ Reproducir"}</button>
          {variant === "full" ? (
            <>
              <span role="group" aria-label="Color de las barras" className="inline-flex gap-1 rounded-full border border-border p-0.5">
                <button type="button" className="dv-chip border-0" aria-pressed={mode === "gen"} onClick={() => setMode("gen")}>Por generación</button>
                <button type="button" className="dv-chip border-0" aria-pressed={mode === "sex"} onClick={() => setMode("sex")}>Por sexo</button>
              </span>
              <button type="button" className="dv-chip" aria-pressed={ghost} onClick={() => setGhost(!ghost)}>{ghost ? "✓ " : ""}Contorno {obsLast}</button>
            </>
          ) : null}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="dv-pyr mt-2 block h-auto w-full text-text" role="img"
        aria-label={`Pirámide de población de España en ${yr}: ${fM(stats.tot)} de personas, edad media ${f1(stats.mean)} años`}>
        {[100000, 200000, 300000, 400000].filter((v) => v < MAX).map((v) => [-1, 1].map((s) => (
          <g key={`${v}${s}`}>
            <line x1={CX + s * mm(v)} x2={CX + s * mm(v)} y1={PT} y2={H - PB} stroke="currentColor" opacity={0.1} />
            <text className={v % 200000 ? "dv-xl" : "dv-xl2"} x={CX + s * mm(v)} y={H - PB + 16} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.55}>{v / 1000} mil</text>
          </g>
        )))}
        {Array.from({ length: 11 }, (_, k) => k * 10).map((a) => [-1, 1].map((s) => (
          <text key={`${a}${s}`} x={CX + s * (HALF + 8)} y={H - PB - (a + 0.5) * ROW + 4} textAnchor={s < 0 ? "end" : "start"} fontSize={11} fill="currentColor" opacity={0.6}>{a === 100 ? "100+" : `${a} a.`}</text>
        )))}
        <text x={CX - HALF} y={20} fontSize={12} fontWeight={700} fill="currentColor" opacity={0.7}>← Hombres</text>
        <text x={CX + HALF} y={20} textAnchor="end" fontSize={12} fontWeight={700} fill="currentColor" opacity={0.7}>Mujeres →</text>
        {Array.from({ length: 101 }, (_, a) => {
          const birth = yr - a, gi = genOf(birth), fut = birth > obsLast;
          const cm = mode === "gen" ? GENS[gi].c : "#38bdf8", cw = mode === "gen" ? GENS[gi].c : "#f472b6";
          const top = H - PB - (a + 1) * ROW + 0.5, wm = mm(row(y, a, "m")), ww = mm(row(y, a, "w"));
          return (
            <g key={a} opacity={fut ? 0.6 : 0.95}>
              <rect x={CX - wm} y={top} width={wm} height={ROW - 1} rx={1.6} fill={cm} />
              <rect x={CX} y={top} width={ww} height={ROW - 1} rx={1.6} fill={cw} />
            </g>
          );
        })}
        {ghost && Math.abs(y - obsLast) > 0.5 ? <path d={ghostPath} fill="none" stroke="var(--viz-warm)" strokeWidth={1.6} strokeDasharray="4 3" /> : null}
        {variant === "full" && age >= 0 && age <= 100 ? (() => {
          const top = H - PB - (age + 1) * ROW, wm = mm(row(y, age, "m")), ww = mm(row(y, age, "w"));
          return (
            <g>
              <rect x={CX - wm} y={top} width={wm + ww} height={ROW} fill="none" stroke="var(--text)" strokeWidth={1.3} rx={2} />
              <text x={CX + ww + 8} y={top + ROW + 2} fontSize={12} fontWeight={700} fill="var(--text)" stroke="var(--bg)" strokeWidth={3} paintOrder="stroke">Tú · {age} años</text>
            </g>
          );
        })() : null}
      </svg>

      <div className="relative mx-1 mt-2">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden rounded-full bg-surface-2">
          <i className="absolute inset-y-0 left-0 opacity-60" style={{ width: `${pct(Math.min(obsLast, Y1))}%`, background: "linear-gradient(90deg,var(--accent),var(--series-b))" }} />
          {Y1 > obsLast ? <i className="absolute inset-y-0 right-0 opacity-60" style={{ left: `${pct(obsLast)}%`, background: "repeating-linear-gradient(45deg,var(--viz-warm) 0 5px,transparent 5px 10px)" }} /> : null}
        </div>
        <input type="range" min={Y0} max={Y1} step={0.01} value={y} aria-label="Año" aria-valuetext={`${yr}${proj ? ", proyección" : ""}`} className="relative w-full"
          onKeyDown={(e) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(e.key)) { e.preventDefault(); stop(); const d = e.key === "PageUp" ? 10 : e.key === "PageDown" ? -10 : e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : -1; setCur(Math.min(Y1, Math.max(Y0, Math.round(y) + d))); } }}
          onChange={(e) => { stop(); setCur(Number(e.target.value)); }} />
      </div>
      <div className="relative mx-1 h-4 font-mono text-[11px] text-faint" aria-hidden="true">
        {ticks.map((t) => <span key={t} className="absolute" style={{ left: `${pct(t)}%`, transform: `translateX(-${pct(t)}%)` }}>{t}</span>)}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-muted">
        {mode === "gen"
          ? GENS.map((g) => <span key={g.k} className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: g.c }} />{g.k}</span>)
          : <><span className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-[#38bdf8]" />Hombres</span><span className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-[#f472b6]" />Mujeres</span></>}
        {variant === "full" ? <span className="text-faint sm:ml-auto">Barras más claras: personas aún por nacer en la proyección</span> : null}
      </div>
      <p className="mt-3 text-[13px] text-muted">Reparto de la población por generación en {yr}</p>
      <div className="mt-1.5 flex h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        {stats.g.map((c, i) => c > 0 ? <i key={i} className="block h-full" style={{ width: `${(c / stats.tot) * 100}%`, background: GENS[i].c }} title={`${GENS[i].k}: ${fM(c)}`} /> : null)}
      </div>

      <div className={`mt-4 grid gap-3 ${variant === "hero" ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 lg:grid-cols-4"}`}>
        {[
          ["Población", fM(stats.tot), "personas a 1 de enero"],
          ["Edad media", `${f1(stats.mean)} años`, proj ? "proyección" : "calculada sobre la pirámide"],
          ["Mayores de 65", `${f1((stats.o65 / stats.tot) * 100)} %`, `${fM(stats.o65)} personas`],
          ["Mayores por cada 100 jóvenes", f0((stats.o65 / stats.u16) * 100), "65+ frente a menores de 16"],
        ].map(([k, v, s]) => (
          <div key={k} className="card p-3.5">
            <small className="block text-[12.5px] text-muted">{k}</small>
            <b className="dv-bignum block text-2xl sm:text-3xl">{v}</b>
            <span className="text-[12.5px] text-faint">{s}</span>
          </div>
        ))}
      </div>

      {variant === "full" ? (
        <div className="mt-4 grid gap-4 md:grid-cols-[1.15fr_1fr]">
          <div className="card p-5">
            <p className="dv-eyebrow">Tu generación</p>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight">¿Dónde estás tú en esta pirámide?</h2>
            <label className="mt-3 flex items-center gap-3 text-sm text-muted">Año de nacimiento
              <input type="text" inputMode="numeric" maxLength={4} value={byTxt} onChange={(e) => { const t = e.target.value.replace(/\D/g, ""); setByTxt(t); const v = Number(t); if (t.length === 4 && v >= 1900 && v <= 2076) setBy(v); }} className="dv-field w-28" />
            </label>
            <p className="mt-3 text-[15px] text-muted">
              {age < 0 ? <>En <b className="text-text">{yr}</b> todavía no has nacido: naces en {by}.</>
                : age > 100 ? <>En <b className="text-text">{yr}</b> tendrías más de 100 años.</>
                : you ? <>En <b className="text-text">{yr}</b> tienes <b className="text-text">{age}</b> años. Hay <b className="text-text">{f0(you.n)}</b> personas de tu edad en España: tu edad es la <b className="text-text">n.º {you.rank}</b> más numerosa de las 101 de ese año.</> : null}
            </p>
            <p className="mt-2 text-[12.5px] text-faint">Tu edad se marca con un contorno en la pirámide. Mueve el año para verte envejecer.</p>
          </div>
          <div className="card p-5">
            <p className="dv-eyebrow">Hito calculado con los datos</p>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight">Los mayores de 65 superaron a los menores de 16</h2>
            {hito ? (() => {
              const i = yi(obsLast); const t = data.men[i].map((v, a) => v + data.women[i][a]);
              return (
                <p className="mt-2 text-[15px] text-muted">
                  Desde <b className="text-text">{hito}</b> hay más personas de 65 años o más que menores de 16. En {obsLast} son{" "}
                  <b className="text-text">{fM(t.slice(65).reduce((s, v) => s + v, 0))}</b> frente a <b className="text-text">{fM(t.slice(0, 16).reduce((s, v) => s + v, 0))}</b>.
                </p>
              );
            })() : null}
            {hito ? <button type="button" className="btn-ghost mt-3" onClick={() => { stop(); setCur(hito); }}>Ir a {hito}</button> : null}
          </div>
          <div className="md:col-span-2">
            <ShareButton title={`España en ${yr}: la pirámide de población · Powstats`} label={`Compartir la pirámide de ${yr}`} className="dv-chip" />
          </div>
        </div>
      ) : (
        <p className="mt-4"><Link href="/explorar/piramide" className="font-semibold text-accent">Abrir la pirámide completa, con la proyección del INE hasta {projUntil ?? years[years.length - 1]} →</Link></p>
      )}
    </div>
  );
}
