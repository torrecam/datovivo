"use client";
import { getPlace } from "@/lib/place";
import { useEffect, useMemo, useState } from "react";
import type { FaceData, FmtKind } from "@/lib/viz/faceoff";
import { ProvincePicker } from "./ProvincePicker";
import { ShareButton, syncUrl } from "./ShareButton";
import { f0, f1 } from "./fmt";

type MapGeo = { w: number; h: number; canarias: number[]; paths: Record<string, string> };
const CA = "var(--accent)", CB = "var(--series-b)";
const FMT: Record<FmtKind, (v: number) => string> = {
  int: f0, dec1: f1, pct: (v) => `${f1(v)} %`, signedPct: (v) => `${v >= 0 ? "+" : "−"}${f1(Math.abs(v))} %`,
};

function Mini({ geo, c, col }: { geo: MapGeo; c: string; col: string }) {
  return (
    <svg viewBox={`0 0 ${geo.w} ${geo.h}`} className="hidden h-24 w-auto shrink-0 sm:block" aria-hidden="true">
      {Object.entries(geo.paths).map(([k, d]) => <path key={k} d={d} fill={k === c ? col : "var(--border)"} stroke="var(--bg)" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
    </svg>
  );
}

export function CaraACara({ data, geo }: { data: FaceData; geo: MapGeo }) {
  const NAME = useMemo(() => Object.fromEntries(data.provinces.map((p) => [p.code, p.name])) as Record<string, string>, [data]);
  const [a, setA] = useState("26");
  const [b, setB] = useState("31");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const q = new URLSearchParams(window.location.search);
    const qa = q.get("a") ?? getPlace()?.p ?? null, qb = q.get("b");
    if (qa && NAME[qa]) setA(qa); if (qb && NAME[qb]) setB(qb);
  }, [NAME]);
  useEffect(() => { if (mounted) syncUrl({ a, b }); }, [a, b, mounted]);

  const codes = data.provinces.map((p) => p.code);
  let wa = 0, wb = 0;
  const rows = data.metrics.map((m) => {
    const va = m.values[a], vb = m.values[b];
    let win: "a" | "b" | null = null;
    if (m.better && va != null && vb != null && va !== vb) { win = (m.better === "high") === va > vb ? "a" : "b"; if (win === "a") wa++; else wb++; }
    const f = (v: number) => (m.log ? Math.log(v) : v);
    const all = codes.map((c) => m.values[c]).filter((v): v is number => v != null).map(f);
    const mn = Math.min(...all), mx = Math.max(...all);
    const w = (v: number) => Math.max(3, ((f(v) - mn) / (mx - mn || 1)) * 100);
    return { m, va, vb, win, w };
  });
  const scored = data.metrics.filter((m) => m.better).length;

  const years = data.pop.labels;
  const idx = (c: string) => { const s = data.pop.values[c] ?? [], o = s[0]; return s.map((v) => (v && o ? (v / o) * 100 : null)); };
  const ia = idx(a), ib = idx(b);
  const allI = [...ia, ...ib].filter((v): v is number => v != null);
  const mn = Math.min(...allI, 100), mx = Math.max(...allI, 100), W = 1000, H = 230;
  const yOf = (v: number) => H - 24 - ((v - mn) / (mx - mn || 1)) * (H - 48);
  const P = (s: (number | null)[]) => "M" + s.map((v, i) => (v == null ? null : `${(8 + (i / (s.length - 1)) * (W - 16)).toFixed(1)},${yOf(v).toFixed(1)}`)).filter(Boolean).join("L");
  const verdict = wa === wb ? "Empate" : `Gana ${wa > wb ? NAME[a] : NAME[b]}`;

  return (
    <div className="space-y-4">
      <div className="card p-4 sm:p-5">
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <ProvincePicker label="Primera provincia" options={data.provinces} value={a} onChange={setA} accent={CA} size="lg" />
          <button type="button" className="btn-ghost justify-self-center" onClick={() => { setA(b); setB(a); }} aria-label="Intercambiar provincias">⇄</button>
          <ProvincePicker label="Segunda provincia" options={data.provinces} value={b} onChange={setB} accent={CB} size="lg" />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <button type="button" className="dv-chip" onClick={() => {
            const pick = () => codes[Math.floor(Math.random() * codes.length)];
            const x = pick(); let y = pick(); while (y === x) y = pick(); setA(x); setB(y);
          }}>🎲 Pareja al azar</button>
          <ShareButton title={`${NAME[a]} frente a ${NAME[b]} · DatoVivo`} text={`${NAME[a]} frente a ${NAME[b]}: ${wa}-${wb}`} label="Compartir este cara a cara" className="dv-chip" />
        </div>
      </div>

      <section className="card p-5" aria-live="polite">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex min-w-0 items-center gap-3">{mounted ? <Mini geo={geo} c={a} col={CA} /> : null}<div className="min-w-0"><b className="dv-bignum block text-5xl sm:text-7xl" style={{ color: CA }}>{wa}</b><small className="block truncate text-muted">{NAME[a]}</small></div></div>
          <div className="text-center"><b className="font-display block text-base sm:text-xl">{verdict}</b><span className="text-[12.5px] leading-tight text-muted">de {scored} indicadores<br />comparables</span></div>
          <div className="flex min-w-0 items-center justify-end gap-3 text-right"><div className="min-w-0"><b className="dv-bignum block text-5xl sm:text-7xl" style={{ color: CB }}>{wb}</b><small className="block truncate text-muted">{NAME[b]}</small></div>{mounted ? <Mini geo={geo} c={b} col={CB} /> : null}</div>
        </div>
      </section>

      <section className="card divide-y divide-border p-5" aria-label="Indicadores">
        {rows.map(({ m, va, vb, win, w }) => (
          <div key={m.k} className="py-3 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <h3 className="font-display text-[17px] font-bold">{m.k}</h3>
              {win ? <span className="rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ color: win === "a" ? CA : CB, border: "1px solid currentColor" }}>✓ {NAME[win === "a" ? a : b]} · {m.lab}</span>
                : m.better ? <span className="text-[12px] text-muted">Empate</span> : <span className="text-[12px] text-muted">No puntúa</span>}
            </div>
            <p className="text-[12.5px] text-muted">{m.u}{m.log ? " · escala logarítmica" : ""}</p>
            {([[va, CA, a], [vb, CB, b]] as const).map(([v, col, c]) => (
              <div key={col} className="mt-1.5 grid grid-cols-[1fr_auto] items-center gap-3">
                <div className="h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${NAME[c]}: ${v == null ? "sin dato" : FMT[m.fmt](v)}`}>
                  <i className="block h-full rounded-full transition-[width] duration-500" style={{ width: v == null ? 0 : `${w(v)}%`, background: col }} />
                </div>
                <span className="min-w-[5.5rem] text-right font-display text-lg font-bold tabular-nums" style={{ color: col }}>{v == null ? "s. d." : FMT[m.fmt](v)}</span>
              </div>
            ))}
          </div>
        ))}
        <p className="pt-3 text-[12.5px] text-muted">Las barras sitúan cada valor entre el mínimo y el máximo de las 52 provincias.</p>
      </section>

      <section className="card p-5">
        <p className="dv-eyebrow">Evolución</p>
        <h2 className="font-display text-xl font-bold">Habitantes desde {years[0]} ({years[0]} = 100)</h2>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full text-text" role="img" aria-label={`Población de ${NAME[a]} y ${NAME[b]} desde ${years[0]}, en índice ${years[0]} = 100: hoy ${ia[ia.length - 1] != null ? f0(ia[ia.length - 1]!) : "s. d."} y ${ib[ib.length - 1] != null ? f0(ib[ib.length - 1]!) : "s. d."}`}>
          <line x1={8} x2={W - 8} y1={yOf(100)} y2={yOf(100)} stroke="currentColor" opacity={0.25} strokeDasharray="3 4" />
          <text x={12} y={yOf(100) + 16} fontSize={12} fill="currentColor" opacity={0.6}>{years[0]} = 100</text>
          <path d={P(ia)} fill="none" stroke={CA} strokeWidth={3.2} strokeLinejoin="round" />
          <path d={P(ib)} fill="none" stroke={CB} strokeWidth={3.2} strokeLinejoin="round" />
          <text x={8} y={H - 4} fontSize={12} fill="currentColor" opacity={0.6}>{years[0]}</text>
          <text x={W - 8} y={H - 4} textAnchor="end" fontSize={12} fill="currentColor" opacity={0.6}>{years[years.length - 1]}</text>
        </svg>
        <div className="mt-1 flex flex-wrap gap-4 text-sm text-muted">
          <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: CA }} />{NAME[a]}: {ia[ia.length - 1] != null ? f0(ia[ia.length - 1]!) : "–"}</span>
          <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: CB }} />{NAME[b]}: {ib[ib.length - 1] != null ? f0(ib[ib.length - 1]!) : "–"}</span>
        </div>
      </section>
    </div>
  );
}
