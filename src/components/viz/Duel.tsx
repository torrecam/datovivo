"use client";
import { useEffect, useMemo, useState } from "react";
import type { ProvincialData } from "@/lib/viz/data";
import { nameMap } from "./indicators";
import { f0, f1 } from "./fmt";

type MapGeo = { w: number; h: number; canarias: number[]; paths: Record<string, string> };
const CA = "var(--accent)", CB = "var(--series-b)";

export function Duel({ data, geo }: { data: ProvincialData; geo: MapGeo }) {
  const NAME = useMemo(() => nameMap(data), [data]);
  const provs = useMemo(() => data.provinces.filter((p) => p.code !== "00").map((p) => p.code).sort((a, b) => NAME[a].localeCompare(NAME[b], "es")), [data, NAME]);
  const [a, setA] = useState("26");
  const [b, setB] = useState("31");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const qa = q.get("a"), qb = q.get("b");
    if (qa && NAME[qa]) setA(qa); if (qb && NAME[qb]) setB(qb);
  }, [NAME]);
  useEffect(() => {
    const u = new URL(window.location.href); u.searchParams.set("a", a); u.searchParams.set("b", b);
    window.history.replaceState(null, "", u);
  }, [a, b]);

  const last = (k: keyof Omit<ProvincialData, "provinces">, c: string) => {
    const v = data[k].values[c]; if (!v) return null;
    for (let i = v.length - 1; i >= 0; i--) if (v[i] != null) return v[i];
    return null;
  };
  const lastLabel = (k: keyof Omit<ProvincialData, "provinces">) => data[k].labels[data[k].labels.length - 1];
  const popAt = (c: string, y: string) => { const i = data.pop.labels.indexOf(y); return i < 0 ? null : data.pop.values[c]?.[i] ?? null; };
  const popLast = lastLabel("pop");

  const METRICS = [
    { k: "Habitantes", u: `personas a 1 de enero de ${popLast}`, get: (c: string) => last("pop", c), fmt: f0, better: null as null | "high" | "low", lab: "", log: true },
    { k: "Crecimiento desde 2000", u: `variación de la población, 2000 → ${popLast}`, get: (c: string) => { const x = popAt(c, "2000"), y = popAt(c, popLast); return x && y ? (y / x - 1) * 100 : null; }, fmt: (v: number) => `${v >= 0 ? "+" : "−"}${f1(Math.abs(v))} %`, better: "high" as const, lab: "crece más" },
    { k: "Edad media", u: `años, ${lastLabel("edad")}`, get: (c: string) => last("edad", c), fmt: f1, better: "low" as const, lab: "más joven" },
    { k: "Envejecimiento", u: `mayores de 64 por cada 100 menores de 16, ${lastLabel("enve")}`, get: (c: string) => last("enve", c), fmt: f0, better: "low" as const, lab: "menos envejecida" },
    { k: "Esperanza de vida", u: `años al nacer, ${lastLabel("esp")}`, get: (c: string) => last("esp", c), fmt: f1, better: "high" as const, lab: "vive más" },
    { k: "Tasa de paro", u: `% de la población activa (EPA), ${lastLabel("paro")}`, get: (c: string) => last("paro", c), fmt: (v: number) => `${f1(v)} %`, better: "low" as const, lab: "menos paro" },
  ];

  let wa = 0, wb = 0;
  const rows = METRICS.map((m) => {
    const va = m.get(a), vb = m.get(b);
    let win: "a" | "b" | null = null;
    if (m.better && va != null && vb != null && va !== vb) { win = (m.better === "high") === va > vb ? "a" : "b"; if (win === "a") wa++; else wb++; }
    const f = (v: number) => (m.log ? Math.log(v) : v);
    const all = provs.map((c) => m.get(c)).filter((v): v is number => v != null).map(f);
    const mn = Math.min(...all), mx = Math.max(...all);
    const w = (v: number) => Math.max(3, ((f(v) - mn) / (mx - mn || 1)) * 100);
    return { m, va, vb, win, w };
  });

  const years = data.pop.labels;
  const ia = years.map((y) => { const v = popAt(a, y), o = popAt(a, years[0]); return v && o ? (v / o) * 100 : null; });
  const ib = years.map((y) => { const v = popAt(b, y), o = popAt(b, years[0]); return v && o ? (v / o) * 100 : null; });
  const allI = [...ia, ...ib].filter((v): v is number => v != null);
  const mn = Math.min(...allI, 100), mx = Math.max(...allI, 100), W = 1000, H = 230;
  const yOf = (v: number) => H - 24 - ((v - mn) / (mx - mn || 1)) * (H - 48);
  const P = (s: (number | null)[]) => "M" + s.map((v, i) => (v == null ? null : `${(8 + (i / (s.length - 1)) * (W - 16)).toFixed(1)},${yOf(v).toFixed(1)}`)).filter(Boolean).join("L");

  const Line = ({ v, col, k, w, win, fmt, lab }: { v: number | null; col: string; k: "a" | "b"; w: (v: number) => number; win: "a" | "b" | null; fmt: (v: number) => string; lab: string }) => (
    <div className="grid grid-cols-[1fr_auto] items-center gap-3">
      <div className="h-3 overflow-hidden rounded-full bg-surface-2"><i className="block h-full rounded-full transition-[width] duration-500" style={{ width: v == null ? 0 : `${w(v)}%`, background: col }} /></div>
      <span className="min-w-[7.5rem] text-right font-display text-lg font-bold tabular-nums" style={{ color: col }}>
        {v == null ? "s. d." : fmt(v)}
        {win === k ? <span className="ml-2 rounded-full border px-1.5 py-0.5 align-middle font-sans text-[10.5px] font-semibold uppercase tracking-wide" style={{ borderColor: col }}>{lab}</span> : null}
      </span>
    </div>
  );

  const Mini = ({ c, col }: { c: string; col: string }) => (
    <svg viewBox={`0 0 ${geo.w} ${geo.h}`} className="hidden h-24 w-auto shrink-0 sm:block" aria-hidden="true">
      {Object.entries(geo.paths).map(([k, d]) => <path key={k} d={d} fill={k === c ? col : "var(--border)"} stroke="var(--bg)" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
    </svg>
  );
  const Pick = ({ v, set, label }: { v: string; set: (c: string) => void; label: string }) => (
    <select aria-label={label} value={v} onChange={(e) => set(e.target.value)} className="dv-field font-display text-lg font-bold sm:text-2xl">
      {provs.map((c) => <option key={c} value={c}>{NAME[c]}</option>)}
    </select>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
        {Pick({ v: a, set: setA, label: "Provincia A" })}
        <span className="dv-bignum text-2xl text-faint sm:text-4xl">VS</span>
        {Pick({ v: b, set: setB, label: "Provincia B" })}
      </div>

      <section className="card grid grid-cols-[1fr_auto_1fr] items-center gap-3 p-5">
        <div className="flex items-center gap-3"><Mini c={a} col={CA} /><div><b className="dv-bignum block text-5xl sm:text-7xl" style={{ color: CA }}>{wa}</b><small className="text-muted">{NAME[a]}</small></div></div>
        <div className="text-center text-[13px] leading-tight text-muted">de 5 indicadores<br />comparables</div>
        <div className="flex items-center justify-end gap-3 text-right"><div><b className="dv-bignum block text-5xl sm:text-7xl" style={{ color: CB }}>{wb}</b><small className="text-muted">{NAME[b]}</small></div><Mini c={b} col={CB} /></div>
      </section>

      <section className="card divide-y divide-border p-5">
        {rows.map(({ m, va, vb, win, w }) => (
          <div key={m.k} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3"><b className="font-display text-[17px]">{m.k}</b><span className="text-[12.5px] text-muted">{m.u}{m.log ? " · escala logarítmica" : ""}</span></div>
            <Line v={va} col={CA} k="a" w={w} win={win} fmt={m.fmt} lab={m.lab} />
            <Line v={vb} col={CB} k="b" w={w} win={win} fmt={m.fmt} lab={m.lab} />
          </div>
        ))}
        <p className="pt-3 text-[12.5px] text-faint">Las barras sitúan cada valor entre el mínimo y el máximo de las 52 provincias.</p>
      </section>

      <section className="card p-5">
        <p className="dv-eyebrow">Evolución</p>
        <h2 className="font-display text-xl font-bold">Habitantes desde {years[0]} ({years[0]} = 100)</h2>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full text-text" role="img" aria-label={`Evolución de la población de ${NAME[a]} y ${NAME[b]} desde ${years[0]}`}>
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

      <button type="button" className="btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* sin portapapeles */ } }}>
        {copied ? "Enlace copiado ✓" : "Copiar enlace a este duelo"}
      </button>
    </div>
  );
}
