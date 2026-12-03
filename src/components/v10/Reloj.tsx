"use client";
import { useEffect, useRef, useState } from "react";
import { PlayBar, useTimeline } from "../v9/timeline";
import { every } from "@/lib/every";

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const mLabel = (k: string) => `${MES[+k.slice(5) - 1]} ${k.slice(0, 4)}`;
/** Segundos transcurridos hoy en Madrid. */
const secToday = () => { const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(new Date()); const g = (t: string) => +(p.find((x) => x.type === t)?.value ?? 0); return g("hour") * 3600 + g("minute") * 60 + g("second"); };

/** Reloj de la población: nacimientos y defunciones al ritmo medio de los últimos 12 meses publicados por el INE, en tiempo real. */
export function Reloj({ name, m, b, d, mini = false }: { name: string; m: string[]; b: (number | null)[]; d: (number | null)[]; mini?: boolean }) {
  const last12 = (a: (number | null)[]) => a.slice(-12).reduce<number>((s, x) => s + (x ?? 0), 0);
  const B = last12(b), D = last12(d); const YEAR = 365.2425 * 86400; const rb = B / YEAR, rd = D / YEAR;
  const t0 = useRef(0); const [now, setNow] = useState({ el: 0, today: 0 }); const [pops, setPops] = useState<{ id: number; k: "b" | "d" }[]>([]);
  const prev = useRef({ b: 0, d: 0 }); const box = useRef<HTMLDivElement>(null); const [vis, setVis] = useState(false);
  useEffect(() => { const el = box.current; if (!el) return; const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting)); io.observe(el); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!vis) return; if (!t0.current) t0.current = performance.now() - now.el * 1000;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setInterval(() => {
      const el = (performance.now() - t0.current) / 1000; setNow({ el, today: secToday() });
      const nb = Math.floor(el * rb), nd = Math.floor(el * rd);
      if (!reduce && (nb > prev.current.b || nd > prev.current.d)) { const add: { id: number; k: "b" | "d" }[] = []; if (nb > prev.current.b) add.push({ id: Math.random(), k: "b" }); if (nd > prev.current.d) add.push({ id: Math.random(), k: "d" }); setPops((p) => [...p.slice(-6), ...add]); }
      prev.current = { b: nb, d: nd };
    }, 200);
    return () => clearInterval(id);
  }, [vis, rb, rd]); // eslint-disable-line react-hooks/exhaustive-deps
  const nb = Math.floor(now.el * rb), nd = Math.floor(now.el * rd);
  const tb = now.today * rb, td = now.today * rd;
  const n = m.length; const { t, playing, toggle, seek, ref } = useTimeline(n, { stepMs: 55, autoplay: !mini });
  const maxV = Math.max(...b.map((x) => x ?? 0), ...d.map((x) => x ?? 0));
  const W = 900, H = 260, mid = H / 2, bw = (W - 20) / n; const neg = m.filter((_, i) => (d[i] ?? 0) > (b[i] ?? 0)).length;
  const kM = Math.round(t);
  return (
    <div ref={box}>
      <div className={`grid gap-3 ${mini ? "grid-cols-2" : "sm:grid-cols-3"}`}>
        <div className={`relative rounded-2xl border border-border bg-surface-2/60 ${mini ? "p-3" : "p-4"}`} style={{ "--c": "#2dd4bf" } as React.CSSProperties}>
          <p className="text-[12px] font-bold uppercase tracking-wider text-muted">👶 Nace un bebé</p>
          <p className={`dv-bignum mt-1 leading-tight ${mini ? "whitespace-nowrap text-[17px]" : "text-[26px] sm:text-[30px]"}`}>cada {every(1 / rb)}</p>
          <p className="mt-1 text-[13px] text-muted">desde que abriste esta página: <b key={nb} className="dv-tick inline-block text-text">{n0.format(nb)}</b></p>
          {pops.filter((p) => p.k === "b").map((p) => <span key={p.id} aria-hidden="true" className="dv-born right-4 top-3 text-2xl">👶</span>)}
        </div>
        <div className={`relative rounded-2xl border border-border bg-surface-2/60 ${mini ? "p-3" : "p-4"}`} style={{ "--c": "#fb7185" } as React.CSSProperties}>
          <p className="text-[12px] font-bold uppercase tracking-wider text-muted">🕯️ Muere una persona</p>
          <p className={`dv-bignum mt-1 leading-tight ${mini ? "whitespace-nowrap text-[17px]" : "text-[26px] sm:text-[30px]"}`}>cada {every(1 / rd)}</p>
          <p className="mt-1 text-[13px] text-muted">desde que abriste esta página: <b key={nd} className="dv-tick inline-block text-text">{n0.format(nd)}</b></p>
          {pops.filter((p) => p.k === "d").map((p) => <span key={p.id} aria-hidden="true" className="dv-born right-4 top-3 text-2xl">🕯️</span>)}
        </div>
        {mini ? null : (
          <div className="rounded-2xl border border-border bg-surface-2/60 p-4">
            <p className="text-[12px] font-bold uppercase tracking-wider text-muted">Hoy, desde las 0:00 (estimado)</p>
            <p className="mt-1 text-[15px]"><b className="dv-bignum text-[24px] text-ok">{n0.format(Math.floor(tb))}</b> nacimientos · <b className="dv-bignum text-[24px] text-danger">{n0.format(Math.floor(td))}</b> defunciones</p>
            <p className="mt-1 text-[13px] text-muted">Saldo natural en 12 meses: <b className={B - D >= 0 ? "text-ok" : "text-danger"}>{B - D >= 0 ? "+" : "−"}{n0.format(Math.abs(B - D))}</b></p>
          </div>
        )}
      </div>
      {mini ? null : (
        <div ref={ref} className="mt-4">
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Nacimientos (arriba) y defunciones (abajo) cada mes en ${name} de ${mLabel(m[0])} a ${mLabel(m[n - 1])}: en ${neg} de ${n} meses murió más gente de la que nació`}>
            {m.map((k, i) => { if (i > t + 0.001) return null; const hb = ((b[i] ?? 0) / maxV) * (mid - 18), hd = ((d[i] ?? 0) / maxV) * (mid - 18); const x = 10 + i * bw; const on = i === kM;
              return <g key={k}><rect x={x} y={mid - hb} width={Math.max(1, bw - 1)} height={hb} fill="#2dd4bf" opacity={on ? 1 : 0.75} /><rect x={x} y={mid} width={Math.max(1, bw - 1)} height={hd} fill="#fb7185" opacity={on ? 1 : 0.75} /></g>; })}
            <line x1={10} x2={W - 10} y1={mid} y2={mid} stroke="var(--border)" />
            {m.map((k, i) => (k.endsWith("-01") && +k.slice(0, 4) % 2 === 0 ? <text key={"y" + k} x={10 + i * bw} y={H - 2} fontSize="11.5" fill="var(--faint)" fontFamily="ui-monospace,monospace">{k.slice(0, 4)}</text> : null))}
            <text x={12} y={14} fontSize="12" fill="#2dd4bf" fontWeight={700}>nacimientos</text><text x={12} y={H - 16} fontSize="12" fill="#fb7185" fontWeight={700}>defunciones</text>
          </svg>
          <p className="mt-1 text-[13.5px] text-muted" aria-live="polite">{mLabel(m[kM])}: <b className="text-ok">{n0.format(b[kM] ?? 0)}</b> nacimientos · <b className="text-danger">{n0.format(d[kM] ?? 0)}</b> defunciones</p>
          <PlayBar t={t} n={n} playing={playing} toggle={toggle} seek={seek} label={mLabel(m[kM])} color="#fb7185" />
        </div>
      )}
    </div>
  );
}
