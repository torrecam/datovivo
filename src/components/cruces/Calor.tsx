"use client";
import { useEffect, useMemo, useState } from "react";
import { Kpi, How } from "@/components/ui";
import { ProvincePicker } from "@/components/viz/ProvincePicker";
import { ShareButton, syncUrl } from "@/components/viz/ShareButton";
import { HeatStripes } from "./Bars";
import { getPlace } from "@/lib/place";

type P = { cap: string; d35a: number; d35b: number; n20a: number; n20b: number; d40b: number; series: number[]; pop: number; pct65: number | null; pct80: number | null; pop80: number };
export type CalorProps = { prov: Record<string, P>; first: number; last: number; names: Record<string, string>; geo: { w: number; h: number; canarias: number[]; paths: Record<string, string> }; init?: string };
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const heat = (t: number) => { const st = [[254, 240, 138], [251, 191, 36], [249, 115, 22], [220, 38, 38], [153, 27, 27]]; const x = Math.max(0, Math.min(1, t)) * 4; const i = Math.min(3, Math.floor(x)); const f = x - i; return `rgb(${st[i].map((c, k) => Math.round(c + (st[i + 1][k] - c) * f)).join(",")})`; };

export function Calor({ data }: { data: CalorProps }) {
  const [sel, setSel] = useState(data.init && data.prov[data.init] ? data.init : "26");
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const p = new URLSearchParams(window.location.search).get("p") ?? getPlace()?.p; if (p && data.prov[p]) setSel(p); setMounted(true); }, [data.prov]);
  useEffect(() => { if (mounted) syncUrl({ p: sel }); }, [sel, mounted]);
  const E = Object.entries(data.prov).filter(([, v]) => v.pct65 != null);
  const m65 = med(E.map(([, v]) => v.pct65!)), mgain = med(E.map(([, v]) => v.d35b - v.d35a));
  const x = data.prov[sel]; const gain = x.d35b - x.d35a; const double = x.pct65 != null && x.pct65 > m65 && gain > mgain;
  const nDouble = E.filter(([, v]) => v.pct65! > m65 && v.d35b - v.d35a > mgain).length;
  const expo = useMemo(() => E.map(([c, v]) => ({ c, v: v.pop80 * v.d35b })).sort((a, b) => b.v - a.v), [E]);
  const gmax = Math.max(...E.map(([, v]) => v.d35b - v.d35a));
  const [cx0, cy0, cx1, cy1] = data.geo.canarias;
  // dispersión
  const W = 640, H = 400, X = (v: number) => 50 + ((v - 14) / (36 - 14)) * 575, Y = (v: number) => 370 - (Math.sqrt(Math.max(0, v)) / Math.sqrt(26)) * 345;
  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <ProvincePicker label="Tu provincia" options={Object.keys(data.prov).map((c) => ({ code: c, name: data.names[c] ?? c }))} value={sel} onChange={setSel} size="lg" accent="#f43f5e" className="min-w-[16rem]" />
        <span className="dv-chip">🗓️ {data.first}-1990 frente a {data.last - 29}-{data.last}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-live="polite">
        <Kpi icon="🌡️" label={`Días de 35 °C o más al año en ${x.cap}`} value={n1.format(x.d35b)} unit={`antes ${n1.format(x.d35a)}`} delta={{ text: `${gain >= 0 ? "+" : "−"}${n1.format(Math.abs(gain))} días`, dir: gain > 0 ? "up" : gain < 0 ? "down" : "eq", good: gain > 0 ? false : null }} />
        <Kpi icon="🌙" label="Noches tropicales (mínima ≥ 20 °C)" value={n1.format(x.n20b)} unit={`antes ${n1.format(x.n20a)}`} delta={{ text: `${x.n20b - x.n20a >= 0 ? "+" : "−"}${n1.format(Math.abs(x.n20b - x.n20a))} al año`, dir: x.n20b > x.n20a ? "up" : "down", good: x.n20b > x.n20a ? false : null }} />
        <Kpi icon="👵" label={`Tienen 65 años o más en ${data.names[sel]}`} value={x.pct65 != null ? n1.format(x.pct65) : "—"} unit="%"
          delta={double ? { text: "doble riesgo", dir: "up", good: false } : null} hint={`${n0.format(x.pop80)} personas de 80 o más`} />
        <Kpi icon="🔥" label={`Días de 40 °C o más (${data.last - 29}-${data.last})`} value={n1.format(x.d40b)} unit="al año" hint={x.d40b < 1 ? "aún excepcional" : "ya habitual"} />
      </div>

      <section className="card mt-4 p-4 sm:p-5" aria-labelledby="cl-st">
        <h2 id="cl-st" className="font-display text-xl font-bold tracking-tight">{x.cap}: un verano por barra</h2>
        <p className="text-sm text-muted">Días de 35 °C o más cada año, de {data.first} a {data.last}.</p>
        <HeatStripes series={x.series} first={data.first} label={`Días con máxima de 35 °C o más en ${x.cap} cada año`} />
        <How>Temperatura máxima y mínima diarias del reanálisis ERA5 (Copernicus) en la celda de unos 25 km que contiene la capital, servidas por Open-Meteo. Un reanálisis suaviza los extremos: los recuentos pueden ser algo menores que en un observatorio de AEMET, pero la tendencia es comparable.</How>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-5" aria-labelledby="cl-sc">
          <h2 id="cl-sc" className="font-display text-xl font-bold tracking-tight">Doble riesgo</h2>
          <p className="text-sm text-muted">Arriba a la derecha: más calor nuevo y más mayores que la provincia mediana ({nDouble} provincias). Tamaño = personas de 80+.</p>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label={`Dispersión de las provincias: porcentaje de 65 años o más frente a días de 35 °C ganados. ${data.names[sel]}: ${n1.format(x.pct65 ?? 0)} % y ${n1.format(gain)} días.`}>
            <rect x={X(m65)} y={20} width={625 - X(m65)} height={Y(mgain) - 20} fill="#f43f5e" opacity={0.09} rx={8} />
            <text x={620} y={38} textAnchor="end" fontSize={12} fill="#f43f5e" fontWeight={700}>doble riesgo</text>
            <line x1={X(m65)} x2={X(m65)} y1={20} y2={370} stroke="#f43f5e" strokeDasharray="4 4" opacity={0.6} />
            <line x1={50} x2={625} y1={Y(mgain)} y2={Y(mgain)} stroke="#f43f5e" strokeDasharray="4 4" opacity={0.6} />
            {[15, 20, 25, 30, 35].map((v) => <text key={v} x={X(v)} y={392} fontSize={11} textAnchor="middle" fill="var(--faint)">{v} %</text>)}
            {[0, 1, 5, 10, 20].map((v) => <text key={v} x={44} y={Y(v) + 4} fontSize={11} textAnchor="end" fill="var(--faint)">+{v}</text>)}
            <text x={52} y={14} fontSize={11} fill="var(--faint)">↑ días de 35 °C ganados</text>
            <text x={625} y={384} fontSize={11} textAnchor="end" fill="var(--faint)">% de 65 años o más →</text>
            {E.map(([c, v]) => {
              const g = v.d35b - v.d35a, r = 3 + Math.sqrt(v.pop80 / 2000);
              return <g key={c} onClick={() => setSel(c)} className="cursor-pointer">
                <circle cx={X(v.pct65!)} cy={Y(g)} r={c === sel ? r + 2 : r} fill={c === sel ? "#f43f5e" : "var(--faint)"} opacity={c === sel ? 1 : 0.45} stroke={c === sel ? "var(--text)" : "none"} strokeWidth={2}><title>{`${data.names[c]}: ${n1.format(v.pct65!)} % de 65+, +${n1.format(g)} días`}</title></circle>
                {c === sel || g > 18 || v.pct65! > 31.5 ? <text x={X(v.pct65!) + r + 4} y={Y(g) + 4} fontSize={12} fill={c === sel ? "var(--text)" : "var(--muted)"} fontWeight={c === sel ? 700 : 400}>{data.names[c]}</text> : null}
              </g>;
            })}
          </svg>
        </section>
        <section className="card p-4 sm:p-5" aria-labelledby="cl-map">
          <h2 id="cl-map" className="font-display text-xl font-bold tracking-tight">El mapa del calor nuevo</h2>
          <p className="text-sm text-muted">Días de 35 °C ganados al año entre los dos periodos.</p>
          <svg viewBox={`0 0 ${data.geo.w} ${data.geo.h}`} className="dv-map mt-2 block h-auto w-full" role="img" aria-label="Mapa de los días de 35 °C ganados por provincia">
            <rect x={cx0 - 4} y={cy0 - 4} width={cx1 - cx0 + 8} height={cy1 - cy0 + 8} rx={10} fill="none" stroke="currentColor" className="text-faint" strokeDasharray="4 4" opacity={0.5} />
            {Object.entries(data.geo.paths).map(([c, d]) => { const v = data.prov[c]; const g = v ? v.d35b - v.d35a : null; return <path key={c} d={d} data-sel={c === sel} onClick={() => v && setSel(c)} fill={g == null ? "var(--surface-2)" : heat(Math.sqrt(Math.max(0, g) / gmax))}><title>{`${data.names[c]}: ${g == null ? "sin dato" : `+${n1.format(g)} días`}`}</title></path>; })}
          </svg>
          <div className="mt-2 max-w-xs"><div className="h-2.5 rounded-full" style={{ background: `linear-gradient(90deg,${[0, 0.25, 0.5, 0.75, 1].map(heat).join(",")})` }} /><div className="mt-1 flex justify-between text-[12px] text-muted"><span>+0</span><span>+{n0.format(gmax)} días</span></div></div>
        </section>
      </div>

      <section className="card mt-4 p-4 sm:p-5" aria-labelledby="cl-rk">
        <h2 id="cl-rk" className="font-display text-xl font-bold tracking-tight">Mayores expuestos</h2>
        <p className="text-sm text-muted">Personas de 80 años o más × días de 35 °C al año ({data.last - 29}-{data.last}).</p>
        <ol className="mt-3 grid gap-x-8 sm:grid-cols-2">
          {expo.slice(0, 10).map((e, i) => (
            <li key={e.c} className="grid grid-cols-[1.5rem_minmax(0,8rem)_1fr_4rem] items-center gap-2 border-t border-border py-1.5 text-[14px]">
              <span className="text-faint tabular-nums">{i + 1}</span>
              <button type="button" className={`truncate text-left hover:text-accent ${e.c === sel ? "font-bold" : ""}`} onClick={() => setSel(e.c)}>{data.names[e.c]}</button>
              <span className="h-2 rounded-full bg-surface-2" aria-hidden="true"><i className="block h-full rounded-full bg-[#f43f5e]" style={{ width: `${(e.v / expo[0].v) * 100}%` }} /></span>
              <span className="text-right tabular-nums">{n1.format(e.v / 1e6)} M</span>
            </li>
          ))}
        </ol>
        <How>«Personas-día»: población de 80 años o más a 1 de enero (INE) por días medios de 35 °C en su capital. Es un índice de exposición, no de mortalidad: no tiene en cuenta el aire acondicionado, la vivienda ni la salud.</How>
      </section>
      <div className="mt-3"><ShareButton title={`Más calor, más mayores: ${data.names[sel]} · DatoVivo`} className="dv-chip" /></div>
    </div>
  );
}
