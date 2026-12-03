"use client";
import { useEffect, useMemo, useState } from "react";
import { Kpi, How, vs } from "@/components/ui";
import { MuniSearch } from "./MuniSearch";
import { ShareButton, syncUrl } from "@/components/viz/ShareButton";
import { getPlace } from "@/lib/place";

type Stat = { med: number | null; min: number | null; max: number | null; n: number };
type List = { scope: "muni" | "prov"; n: number; med: number | null; max: number | null; items: { r: string; d: string; v: number }[] };
export type MuniFuel = { m: string; name: string; prov: string; provName: string; g: List; s: List };
export type DepositoData = {
  fecha: string; n: number; es: { g: Stat; s: Stat }; prov: Record<string, { g: Stat; s: Stat }>; hist: { g: number[]; s: number[] }; provHist: Record<string, { g: number[]; s: number[] }>;
  bin0: number; bin: number; names: Record<string, string>; rp: Record<string, number>; geo: { w: number; h: number; canarias: number[]; paths: Record<string, string> }; initial: MuniFuel;
  /** Municipio fijo (dentro de la ficha): sin buscador. */
  lock?: boolean;
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
const n3 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 3, maximumFractionDigits: 3, useGrouping: "always" });
const FUEL = { g: "Gasóleo A", s: "Gasolina 95" } as const;
const TANKS_PER_MONTH = 2;

function color(t: number) { // 0 = barato (verde azulado) → 1 = caro (rojo)
  const stops = [[20, 184, 166], [250, 204, 21], [249, 115, 22], [220, 38, 38]];
  const x = Math.max(0, Math.min(1, t)) * (stops.length - 1); const i = Math.min(stops.length - 2, Math.floor(x)); const f = x - i;
  return `rgb(${stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * f)).join(",")})`;
}

export function Deposito({ data }: { data: DepositoData }) {
  const [fuel, setFuel] = useState<"g" | "s">("g");
  const [liters, setLiters] = useState(50);
  const [mf, setMf] = useState<MuniFuel>(data.initial);
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);
  const load = async (m: string) => {
    if (!/^\d{5}$/.test(m) || m === mf.m) return;
    setBusy(true);
    try { const r = await fetch(`/api/carburantes?m=${m}`); if (r.ok) setMf(await r.json()); } catch { /* se mantiene el anterior */ } finally { setBusy(false); }
  };
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const f = q.get("c"); if (f === "s" || f === "g") setFuel(f);
    const l = Number(q.get("l")); if (q.has("l") && l >= 20 && l <= 100) setLiters(Math.round(l));
    if (!data.lock) { const m = q.get("m") ?? getPlace()?.m; if (m) load(m); }
    setMounted(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (mounted) syncUrl({ m: data.lock ? null : mf.m, c: fuel === "g" ? null : fuel, l: liters === 50 ? null : liters }); }, [mf.m, fuel, liters, mounted, data.lock]);

  const P = data.prov[mf.prov]?.[fuel]; const E = data.es[fuel]; const list = mf[fuel];
  const best = list.items[0];
  const provFill = P?.med != null ? P.med * liters : null;
  const save = best && list.med != null ? (list.med - best.v) * liters * TANKS_PER_MONTH * 12 : null;
  const rp = data.rp[mf.prov]; const days = provFill && rp ? provFill / (rp / 365) : null;
  const meds = Object.values(data.prov).map((x) => x[fuel].med).filter((v): v is number => v != null && v > 0);
  const lo = Math.min(...meds), hi = Math.max(...meds);
  const ranked = useMemo(() => Object.entries(data.prov).filter(([, x]) => x[fuel].med != null).sort((a, b) => a[1][fuel].med! - b[1][fuel].med!), [data.prov, fuel]);
  const [cx0, cy0, cx1, cy1] = data.geo.canarias;
  const H = data.hist[fuel], PH = data.provHist[mf.prov]?.[fuel] ?? []; const hmax = Math.max(...H), pmax = Math.max(1, ...PH);
  const first = H.findIndex((v) => v > 0), lastB = H.length - 1 - [...H].reverse().findIndex((v) => v > 0);

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        {data.lock ? null : <MuniSearch current={mf.name} label="Tu municipio" onPick={(it) => load(it.code)} />}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Carburante">
          {(["g", "s"] as const).map((f) => <button key={f} type="button" className="dv-chip" aria-pressed={fuel === f} onClick={() => setFuel(f)}>⛽ {FUEL[f]}</button>)}
        </div>
        <label className="dv-chip inline-flex items-center gap-2">🛢️ Depósito
          <input type="range" min={30} max={80} step={5} value={liters} onChange={(e) => setLiters(Number(e.target.value))} aria-valuetext={`${liters} litros`} className="w-24" />
          <b className="tabular-nums text-text">{liters} L</b>
        </label>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-live="polite" aria-busy={busy}>
        <Kpi icon="⛽" label={`Llenar ${liters} L en ${mf.provName} hoy`} value={provFill ? n2.format(provFill) : "—"} unit="€" delta={vs(P?.med, E.med, "España", { digits: 1 })} />
        <Kpi icon="🏷️" label={best ? `La más barata ${list.scope === "muni" ? `en ${mf.name}` : `de ${mf.provName}`}: ${best.r}` : "Sin gasolineras con este carburante"} value={best ? n2.format(best.v * liters) : "—"} unit="€"
          hint={best ? `${n3.format(best.v)} €/l` : undefined} />
        <Kpi icon="💸" label={`Elegir la más barata ${list.scope === "muni" ? `de ${mf.name}` : "de la provincia"} te ahorra`} value={save != null ? n0.format(save) : "—"} unit="€/año"
          hint={`frente al precio mediano · ${TANKS_PER_MONTH} depósitos al mes`} />
        <Kpi icon="⏱️" label="Un depósito equivale a" value={days != null ? n1.format(days) : "—"} unit="días" hint={`de renta neta por persona en ${mf.provName}`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-4 sm:p-5" aria-labelledby="dp-map">
          <h2 id="dp-map" className="font-display text-xl font-bold tracking-tight">El mapa del surtidor</h2>
          <p className="text-sm text-muted">{FUEL[fuel]}: mediana por provincia hoy.</p>
          <svg viewBox={`0 0 ${data.geo.w} ${data.geo.h}`} className="dv-map mt-2 block h-auto w-full" role="img" aria-label={`Mapa del precio mediano de ${FUEL[fuel]} por provincia`}>
            <rect x={cx0 - 4} y={cy0 - 4} width={cx1 - cx0 + 8} height={cy1 - cy0 + 8} rx={10} fill="none" stroke="currentColor" className="text-faint" strokeDasharray="4 4" opacity={0.5} />
            {Object.entries(data.geo.paths).map(([c, d]) => {
              const v = data.prov[c]?.[fuel].med;
              return <path key={c} d={d} data-sel={c === mf.prov} fill={v == null ? "var(--surface-2)" : color((v - lo) / (hi - lo || 1))}><title>{`${data.names[c] ?? c}: ${v == null ? "sin dato" : `${n3.format(v)} €/l`}`}</title></path>;
            })}
          </svg>
          <div className="mt-2 max-w-xs">
            <div className="h-2.5 rounded-full" style={{ background: `linear-gradient(90deg,${[0, 0.33, 0.66, 1].map(color).join(",")})` }} />
            <div className="mt-1 flex justify-between text-[12px] text-muted"><span>{n3.format(lo)} €</span><span>{n3.format(hi)} €</span></div>
          </div>
          <p className="mt-3 text-[13.5px]">Más barata: <b>{data.names[ranked[0]?.[0]]}</b> ({n3.format(ranked[0]?.[1][fuel].med ?? 0)} €) · más cara: <b>{data.names[ranked[ranked.length - 1]?.[0]]}</b> ({n3.format(ranked[ranked.length - 1]?.[1][fuel].med ?? 0)} €)</p>
          <How>Mediana del precio de venta al público de todas las gasolineras de cada provincia en el último envío al Ministerio ({data.fecha}). Canarias, Ceuta y Melilla tienen otros impuestos.</How>
        </section>
        <section className="card p-4 sm:p-5" aria-labelledby="dp-list">
          <h2 id="dp-list" className="font-display text-xl font-bold tracking-tight">Las más baratas {list.scope === "muni" ? `en ${mf.name}` : `de ${mf.provName}`}</h2>
          <p className="text-sm text-muted">{list.scope === "muni" ? `${list.n} gasolineras con ${FUEL[fuel].toLowerCase()} en el municipio.` : `No hay gasolineras en ${mf.name}: mostramos la provincia.`}</p>
          <ol className="mt-2 divide-y divide-border">
            {list.items.map((s, i) => (
              <li key={i} className="grid grid-cols-[1fr_5rem_4.5rem] items-center gap-2 py-2 text-[14px]">
                <span className="min-w-0"><b className="block truncate">{s.r}</b><span className="block truncate text-[12px] text-muted">{s.d}</span></span>
                <span className="h-2 rounded-full bg-surface-2" aria-hidden="true"><i className="block h-full rounded-full bg-[#f59e0b]" style={{ width: `${list.max && best ? 15 + ((s.v - best.v) / (list.max - best.v || 1)) * 85 : 50}%` }} /></span>
                <span className="text-right font-bold tabular-nums">{n2.format(s.v * liters)} €</span>
              </li>
            ))}
          </ol>
          <How>Precio por litro × litros del depósito. El cruce con el municipio se hace por su nombre oficial; las gasolineras de pedanías con otro nombre pueden no aparecer.</How>
        </section>
      </div>

      <section className="card mt-4 p-4 sm:p-5" aria-labelledby="dp-h">
        <h2 id="dp-h" className="font-display text-xl font-bold tracking-tight">Todas las gasolineras de España, por precio</h2>
        <p className="text-sm text-muted">Cuántas venden a cada precio. En ámbar, {mf.provName}.</p>
        <svg viewBox="0 0 1000 220" className="mt-2 w-full" role="img" aria-label={`Distribución del precio de ${FUEL[fuel]} en ${n0.format(E.n)} gasolineras; mediana de España ${E.med != null ? n3.format(E.med) : ""} €`}>
          {H.slice(first, lastB + 1).map((v, k) => {
            const i = first + k, w = 1000 / (lastB - first + 1), h = (v / hmax) * 170, ph = ((PH[i] ?? 0) / pmax) * 110;
            return <g key={i}><rect x={k * w + 1} width={w - 2} y={180 - h} height={h} rx={2} fill="var(--surface-2)" stroke="var(--border)" /><rect x={k * w + 1} width={w - 2} y={180 - Math.max(ph, ph > 0 ? 3 : 0)} height={Math.max(ph, ph > 0 ? 3 : 0)} opacity={0.9} rx={2} fill="#f59e0b"><title>{`${n2.format(data.bin0 + i * data.bin)}–${n2.format(data.bin0 + (i + 1) * data.bin)} €: ${v} en España, ${PH[i] ?? 0} en ${mf.provName}`}</title></rect></g>;
          })}
          {E.med != null ? (() => { const x = ((E.med - (data.bin0 + first * data.bin)) / ((lastB - first + 1) * data.bin)) * 1000; return <g><line x1={x} x2={x} y1={0} y2={182} stroke="var(--text)" strokeWidth={2} /><text x={x + 6} y={14} fontSize="13" fill="var(--text)" fontFamily="ui-monospace,monospace">mediana España {n3.format(E.med)} €</text></g>; })() : null}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => { const v = data.bin0 + (first + t * (lastB - first + 1)) * data.bin; return <text key={t} x={t * 1000} y={208} fontSize="13" textAnchor={t === 0 ? "start" : t === 1 ? "end" : "middle"} fill="var(--faint)" fontFamily="ui-monospace,monospace">{n2.format(v)} €</text>; })}
        </svg>
        <How>Gris: todas las gasolineras de España. Ámbar: las de la provincia, con su propia escala (la más alta = el precio más repetido en la provincia).</How>
      </section>
      <div className="mt-3"><ShareButton title={`¿Cuánto cuesta llenar el depósito en ${mf.name}? · Powstats`} className="dv-chip" /></div>
    </div>
  );
}
