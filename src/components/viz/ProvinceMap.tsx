"use client";
import { getPlace } from "@/lib/place";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProvincialData } from "@/lib/viz/data";
import { INDICATORS, nameMap, type IndKey } from "./indicators";
import { f0, f1 } from "./fmt";
import { ProvincePicker } from "./ProvincePicker";
import { ShareButton, syncUrl } from "./ShareButton";

type MapGeo = { w: number; h: number; canarias: number[]; paths: Record<string, string> };

export function ProvinceMap({ data, geo }: { data: ProvincialData; geo: MapGeo }) {
  const NAME = useMemo(() => nameMap(data), [data]);
  const codes = useMemo(() => Object.keys(geo.paths).filter((c) => NAME[c]), [geo, NAME]);
  const [key, setKey] = useState<IndKey>("pop");
  const ind = INDICATORS.find((i) => i.key === key)!;
  const series = data[key];
  const n = series.labels.length;
  const [idx, setIdx] = useState(n - 1);
  const [sel, setSel] = useState("26");
  const [playing, setPlaying] = useState(false);
  const [tip, setTip] = useState<{ x: number; y: number; c: string } | null>(null);
  const [allRank, setAllRank] = useState(false);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const i = q.get("i") as IndKey | null; if (i && INDICATORS.some((d) => d.key === i)) { setKey(i); setIdx(data[i].labels.length - 1); }
    const p = q.get("p") ?? getPlace()?.p ?? null; if (p && NAME[p]) setSel(p);
    const t = q.get("t"); const k = i && INDICATORS.some((d) => d.key === i) ? i : "pop";
    if (t) { const ti = data[k].labels.indexOf(t); if (ti >= 0) setIdx(ti); }
    setReady(true);
  }, [data, NAME]);
  useEffect(() => {
    if (!ready || playing) return;
    syncUrl({ i: key === "pop" ? null : key, p: sel === "26" ? null : sel, t: idx >= data[key].labels.length - 1 ? null : data[key].labels[idx] });
  }, [ready, playing, key, sel, idx, data]);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; setPlaying(false); };
  const play = () => {
    if (playing) return stop();
    let i = idx >= n - 1 ? 0 : idx; setIdx(i); setPlaying(true);
    timer.current = setInterval(() => { i++; if (i >= n) { stop(); return; } setIdx(i); }, key === "paro" ? 110 : 200);
  };
  const choose = (k: IndKey) => { stop(); setKey(k); setIdx(data[k].labels.length - 1); };
  const i = Math.min(idx, n - 1), lab = series.labels[i];

  const rows = codes.map((c) => ({ c, v: ind.val(series, c, i) })).filter((r): r is { c: string; v: number } => r.v != null).sort((a, b) => b.v - a.v);
  const v = ind.val(series, sel, i), nat = ind.val(series, "00", i);
  const rankPos = rows.findIndex((r) => r.c === sel) + 1;

  const spark = useMemo(() => {
    const s = series.labels.map((_, k) => ind.val(series, sel, k)), ns = series.labels.map((_, k) => ind.val(series, "00", k));
    const all = [...s, ...ns].filter((x): x is number => x != null); const mn = Math.min(...all), mx = Math.max(...all);
    const pt = (x: number, k: number) => [4 + (k / (s.length - 1)) * 292, 70 - ((x - mn) / (mx - mn || 1)) * 62];
    const path = (arr: (number | null)[]) => { const p = arr.map((x, k) => (x == null ? null : pt(x, k))).filter(Boolean) as number[][]; return p.length ? "M" + p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("L") : ""; };
    return { s: path(s), n: path(ns), pt: (k: number) => { const x = s[k]; return x == null ? null : pt(x, k); } };
  }, [series, sel, ind]);
  const dot = spark.pt(i);

  const nm = (c: string) => NAME[c];
  const top = rows[0], bot = rows[rows.length - 1];
  let fact: React.ReactNode = null;
  if (rows.length) {
    if (key === "pop") {
      const lo = rows.filter((r) => r.v < 100).sort((a, b) => a.v - b.v);
      fact = <>En <b>{lab}</b>, <b>{lo.length}</b> de {rows.length} provincias tienen menos habitantes que en {series.labels[0]}{lo.length ? <> (la que más ha perdido: <b>{nm(lo[0].c)}</b>, −{f0(100 - lo[0].v)} %)</> : null}. La que más ha crecido: <b>{nm(top.c)}</b> (+{f0(top.v - 100)} %).</>;
    } else if (key === "edad") fact = <>La provincia más joven en <b>{lab}</b> es <b>{nm(bot.c)}</b> ({f1(bot.v)} años) y la más envejecida, <b>{nm(top.c)}</b> ({f1(top.v)}): {f1(top.v - bot.v)} años de diferencia.</>;
    else if (key === "enve") fact = <>En <b>{lab}</b>, en <b>{rows.filter((r) => r.v > 100).length}</b> de {rows.length} provincias hay más mayores de 64 años que menores de 16.</>;
    else if (key === "esp") fact = <><b>{nm(top.c)}</b> lidera en {lab} con {f1(top.v)} años y <b>{nm(bot.c)}</b> cierra con {f1(bot.v)}: <b>{f1(top.v - bot.v)} años</b> de diferencia según dónde se nace.</>;
    else fact = <>En el <b>{lab}</b> el paro va del <b>{f1(bot.v)} %</b> de {nm(bot.c)} al <b>{f1(top.v)} %</b> de {nm(top.c)}.</>;
  }

  const legend = Array.from({ length: 24 }, (_, k) => {
    const t = k / 23, { min, max } = ind.bar;
    return ind.color(ind.log ? Math.exp(Math.log(min) + (Math.log(max) - Math.log(min)) * t) : min + (max - min) * t);
  }).join(",");
  const [cx0, cy0, cx1, cy1] = geo.canarias;
  const Row = ({ c, v: x }: { c: string; v: number }) => (
    <button key={c} type="button" onClick={() => setSel(c)} className={`grid w-full grid-cols-[minmax(0,8.5rem)_1fr_auto] items-center gap-2 rounded-lg px-2 py-1 text-left text-[13.5px] hover:bg-surface-2 ${c === sel ? "bg-surface-2 font-semibold" : ""}`}>
      <span className="truncate">{allRank ? `${rows.findIndex((r) => r.c === c) + 1}. ` : ""}{nm(c)}</span>
      <span className="h-2 overflow-hidden rounded-full bg-surface-2"><i className="block h-full rounded-full" style={{ width: `${Math.max(4, Math.min(100, ((x - ind.bar.min) / (ind.bar.max - ind.bar.min)) * 100))}%`, background: ind.color(x) }} /></span>
      <span className="tabular-nums">{ind.fmt(x)}</span>
    </button>
  );

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Indicador">
        {INDICATORS.map((d) => <button key={d.key} type="button" className="dv-chip" aria-pressed={d.key === key} onClick={() => choose(d.key)}>{d.name}</button>)}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="card relative p-3 sm:p-5" ref={box}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="dv-bignum dv-year block text-5xl leading-none sm:text-7xl" aria-live="polite">{lab}</span>
              <span className="text-sm text-muted">{ind.name} · {ind.unit}</span>
            </div>
            <button type="button" className="dv-play" onClick={play} aria-label={playing ? "Pausar la animación" : `Reproducir la evolución desde ${series.labels[0]}`}>{playing ? "❚❚ Pausa" : "▶ Reproducir"}</button>
          </div>
          <svg viewBox={`0 0 ${geo.w} ${geo.h}`} className="dv-map mt-2 block h-auto w-full" role="img" aria-label={`Mapa de ${ind.name.toLowerCase()} por provincia en ${lab}`}
            onMouseLeave={() => setTip(null)}>
            <rect x={cx0 - 4} y={cy0 - 4} width={cx1 - cx0 + 8} height={cy1 - cy0 + 8} rx={10} fill="none" stroke="currentColor" className="text-faint" strokeDasharray="4 4" opacity={0.5} />
            {codes.map((c) => {
              const x = ind.val(series, c, i);
              return (
                <path key={c} d={geo.paths[c]} fill={x == null ? "var(--surface-2)" : ind.color(x)} data-sel={c === sel}
                  onClick={() => setSel(c)}
                  onMouseMove={(e) => { const r = box.current!.getBoundingClientRect(); setTip({ x: e.clientX - r.left, y: e.clientY - r.top, c }); }}>
                  <title>{`${NAME[c]}: ${x == null ? "sin dato" : ind.fmt(x)}`}</title>
                </path>
              );
            })}
          </svg>
          {tip ? (() => { const x = ind.val(series, tip.c, i); return (
            <div className="pointer-events-none absolute z-10 rounded-lg border border-border bg-surface px-3 py-2 text-[13px] shadow-lg" style={{ left: Math.min(tip.x + 14, (box.current?.clientWidth ?? 400) - 190), top: tip.y + 14 }}>
              <b className="block">{NAME[tip.c]}</b>{x == null ? "sin dato" : <>{ind.fmt(x)} <span className="text-muted">{ind.unit}</span></>}
            </div>); })() : null}
          <input type="range" min={0} max={n - 1} step={1} value={i} aria-label="Periodo" aria-valuetext={lab} className="mt-2 w-full" onChange={(e) => { stop(); setIdx(Number(e.target.value)); }} />
          <div className="flex justify-between font-mono text-[11px] text-faint"><span>{series.labels[0]}</span><span>{series.labels[n - 1]}</span></div>
          <div className="mt-3 max-w-sm">
            <div className="h-2.5 rounded-full" style={{ background: `linear-gradient(90deg,${legend})` }} />
            <div className="mt-1 flex justify-between text-[12px] text-muted">{ind.scale.map((s) => <span key={s[0]}>{s[0]}</span>)}</div>
          </div>
          <p className="mt-2 text-[13px] text-muted">{ind.desc}</p>
          <div className="mt-3"><ShareButton title={`${ind.name} por provincia · Powstats`} label="Compartir este mapa" className="dv-chip" /></div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <p className="dv-eyebrow">Provincia seleccionada</p>
            <ProvincePicker label="Provincia" hideLabel options={codes.map((c) => ({ code: c, name: NAME[c] }))} value={sel} onChange={setSel} className="mt-2" size="lg" />
            <div className="mt-2 flex items-baseline gap-3">
              <span className="dv-bignum text-4xl">{v == null ? "–" : ind.fmt(v)}</span>
              {rankPos ? <span className="text-sm text-muted">n.º {rankPos} de {rows.length}</span> : null}
            </div>
            <p className="text-[13px] text-muted">{ind.unit}{nat != null ? ` · España: ${ind.fmt(nat)}` : ""}</p>
            <svg viewBox="0 0 300 78" className="mt-2 w-full" aria-hidden="true">
              {spark.n ? <path d={spark.n} fill="none" stroke="var(--faint)" strokeWidth={2} strokeDasharray="4 3" /> : null}
              <path d={spark.s} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
              {dot ? <><line x1={dot[0]} x2={dot[0]} y1={2} y2={76} stroke="currentColor" opacity={0.2} /><circle cx={dot[0]} cy={dot[1]} r={4.5} fill="var(--viz-warm)" /></> : null}
            </svg>
            <div className="flex justify-between font-mono text-[11px] text-faint"><span>{series.labels[0]}</span><span>{spark.n ? "— provincia · - - España" : "provincia"}</span><span>{series.labels[n - 1]}</span></div>
          </div>
          <div className="card p-5">
            <p className="dv-eyebrow">Ranking · {lab}</p>
            <div className="mt-2 space-y-0.5">
              {allRank ? rows.map(Row) : <>
                {rows.slice(0, 6).map(Row)}
                <div className="text-center leading-none text-faint" aria-hidden="true">⋮</div>
                {rows.slice(-6).map(Row)}
              </>}
            </div>
            <button type="button" className="mt-2 text-sm font-semibold text-accent" aria-expanded={allRank} onClick={() => setAllRank(!allRank)}>
              {allRank ? "Ver solo las 6 primeras y las 6 últimas" : `Ver las ${rows.length} provincias`}
            </button>
          </div>
          <div className="card border-l-4 p-5 text-[15px]" style={{ borderLeftColor: "var(--viz-warm)" }}>
            <p className="dv-eyebrow mb-1">Dato curioso (calculado)</p>{fact}
          </div>
        </div>
      </div>
    </div>
  );
}
