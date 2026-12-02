"use client";
import { useEffect, useMemo, useState } from "react";
import { ProvincePicker } from "@/components/viz/ProvincePicker";
import { ShareButton, syncUrl } from "@/components/viz/ShareButton";

type Region = { c: string; n: string; v: Record<string, number> };
export type EuropaData = { regions: Region[]; eu: Record<string, number>; years: Record<string, string> };

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const IND = [
  { k: "pib", t: "PIB por habitante", u: " PPS", f: (v: number) => n0.format(v), better: 1, help: "En paridad de poder de compra (PPS): corrige las diferencias de precios entre países." },
  { k: "paro", t: "Tasa de paro", u: " %", f: (v: number) => n1.format(v), better: -1, help: "Población de 15 a 74 años (Encuesta de Población Activa armonizada)." },
  { k: "vida", t: "Esperanza de vida al nacer", u: " años", f: (v: number) => n1.format(v), better: 1, help: "Ambos sexos." },
  { k: "univ", t: "Con estudios superiores", u: " %", f: (v: number) => n1.format(v), better: 1, help: "Población de 25 a 64 años con educación terciaria (CINE 5-8)." },
  { k: "edad", t: "Edad mediana", u: " años", f: (v: number) => n1.format(v), better: 0, help: "La mitad de la población es más joven y la otra mitad, mayor." },
] as const;
const CN: Record<string, string> = { AT: "Austria", BE: "Bélgica", BG: "Bulgaria", CY: "Chipre", CZ: "Chequia", DE: "Alemania", DK: "Dinamarca", EE: "Estonia", EL: "Grecia", ES: "España", FI: "Finlandia", FR: "Francia", HR: "Croacia", HU: "Hungría", IE: "Irlanda", IT: "Italia", LT: "Lituania", LU: "Luxemburgo", LV: "Letonia", MT: "Malta", NL: "Países Bajos", PL: "Polonia", PT: "Portugal", RO: "Rumanía", SE: "Suecia", SI: "Eslovenia", SK: "Eslovaquia" };

export function Europa({ data }: { data: EuropaData }) {
  const R = data.regions;
  const es = useMemo(() => R.filter((r) => r.c.startsWith("ES")).map((r) => ({ code: r.c, name: r.n })), [R]);
  const [code, setCode] = useState("ES23");
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const r = new URLSearchParams(window.location.search).get("r"); if (r && /^ES\d{2}$/.test(r) && R.some((x) => x.c === r)) setCode(r); setMounted(true); }, [R]);
  useEffect(() => { if (mounted) syncUrl({ r: code }); }, [code, mounted]);
  const me = R.find((r) => r.c === code) ?? R.find((r) => r.c.startsWith("ES"))!;

  const st = useMemo(() => Object.fromEntries(IND.map((i) => {
    const a = R.map((r) => r.v[i.k]); const m = a.reduce((x, y) => x + y, 0) / a.length;
    return [i.k, { m, s: Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length), min: Math.min(...a), max: Math.max(...a) }];
  })), [R]);
  const twins = useMemo(() => {
    const z = (r: Region) => IND.map((i) => (r.v[i.k] - st[i.k].m) / st[i.k].s); const zm = z(me);
    return R.filter((r) => !r.c.startsWith("ES")).map((r) => ({ r, d: Math.hypot(...z(r).map((v, j) => v - zm[j])) })).sort((a, b) => a.d - b.d).slice(0, 3);
  }, [R, me, st]);
  const ranks = IND.map((i) => { const s = [...R].sort((a, b) => (i.better >= 0 ? b.v[i.k] - a.v[i.k] : a.v[i.k] - b.v[i.k])); return s.findIndex((r) => r.c === me.c) + 1; });
  const bestI = IND.map((i, j) => ({ i, r: ranks[j] })).filter((x) => x.i.better).sort((a, b) => a.r - b.r)[0];

  return (
    <div>
      <div className="card grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:items-center">
        <ProvincePicker options={es} value={me.c} onChange={setCode} label="Tu comunidad o ciudad autónoma" size="lg" noun="región" accent="#14b8a6" />
        <p className="text-[15px] text-muted" aria-live="polite">
          <b className="text-text">{me.n}</b> está en el <b className="text-text">{Math.max(1, Math.round((bestI.r / R.length) * 100))} % mejor</b> de las {R.length} regiones de la UE en {bestI.i.t.toLowerCase()}. Abajo, su posición en cada indicador y las regiones europeas que más se le parecen.
        </p>
      </div>

      <div className="card mt-4 divide-y divide-border px-5">
        {IND.map((i, j) => {
          const s = st[i.k]; const W = 1000, L = 10, Rr = 10; const X = (v: number) => L + ((v - s.min) / (s.max - s.min)) * (W - L - Rr);
          const v = me.v[i.k], eu = data.eu[i.k], d = v - eu;
          const cmp = i.better === 0 ? (d > 0 ? "más envejecida que" : "más joven que") : d * i.better > 0 ? "mejor que" : "peor que";
          const pos = i.better ? `puesto ${ranks[j]} de ${R.length}` : `la ${R.length + 1 - ranks[j]}.ª más envejecida de ${R.length}`;
          return (
            <section key={i.k} className="py-4" aria-labelledby={`eu-${i.k}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`eu-${i.k}`} className="font-display text-[17px] font-bold">{i.t} <span className="font-mono text-[12px] font-normal text-faint">{data.years[i.k]}</span></h2>
                <span className="dv-bignum text-2xl">{i.f(v)}{i.u}</span>
              </div>
              <p className="text-[13px] text-muted">{pos} · {cmp} la media de la UE ({d > 0 ? "+" : "−"}{i.f(Math.abs(d))}{i.u}) · {i.help}</p>
              <svg viewBox={`0 0 ${W} 70`} className="mt-1 w-full" role="img" aria-label={`${i.t}: ${me.n} ${i.f(v)}${i.u}; media UE ${i.f(eu)}${i.u}; mínimo ${i.f(s.min)}, máximo ${i.f(s.max)}.`}>
                <g aria-hidden="true">
                  {R.map((r, k) => r.c.startsWith("ES") ? null : <circle key={r.c} cx={X(r.v[i.k]).toFixed(1)} cy={28 + ((k * 37) % 17) - 8} r={3.4} fill="var(--faint)" opacity={0.35} />)}
                  {R.map((r) => !r.c.startsWith("ES") || r.c === me.c ? null : <circle key={r.c} cx={X(r.v[i.k]).toFixed(1)} cy={28} r={4.5} fill="#3b82f6" opacity={0.7} />)}
                  <line x1={X(eu)} x2={X(eu)} y1={6} y2={50} stroke="var(--text)" strokeWidth={2} />
                  <text x={X(eu)} y={65} textAnchor="middle" fontSize="11" fill="var(--muted)">UE {i.f(eu)}</text>
                  <circle cx={X(v)} cy={28} r={9} fill="#14b8a6" stroke="var(--bg)" strokeWidth={2.5} />
                  <text x={L} y={65} fontSize="11" fill="var(--muted)">{i.f(s.min)}</text>
                  <text x={W - Rr} y={65} textAnchor="end" fontSize="11" fill="var(--muted)">{i.f(s.max)}</text>
                </g>
              </svg>
            </section>
          );
        })}
      </div>
      <p className="mt-2 flex flex-wrap gap-4 text-[13px] text-muted" aria-hidden="true">
        <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-[var(--faint)] opacity-50" />Otras regiones de la UE</span>
        <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-[#3b82f6] opacity-70" />Resto de España</span>
        <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-[#14b8a6]" />{me.n}</span>
        <span><i className="mr-1.5 inline-block h-2.5 w-[3px] bg-text" />Media UE-27</span>
      </p>

      <section className="card mt-6 p-5" aria-labelledby="eu-tw">
        <h2 id="eu-tw" className="font-display text-xl font-bold tracking-tight">Las regiones gemelas de {me.n}</h2>
        <p className="mt-1 text-sm text-muted">Las regiones de otros países más parecidas en los cinco indicadores a la vez (distancia entre valores estandarizados). Entre paréntesis, el valor de {me.n}.</p>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          {twins.map(({ r, d }) => (
            <li key={r.c} className="rounded-2xl border border-border bg-surface-2 p-4">
              <span className="font-mono text-[12px] text-muted">{CN[r.c.slice(0, 2)]} · {r.c} · parecido {Math.round(100 / (1 + d))} %</span>
              <b className="font-display mt-0.5 block text-lg">{r.n}</b>
              <table className="mt-2 w-full text-[13px]"><caption className="sr-only">{r.n} frente a {me.n}</caption><tbody>
                {IND.map((i) => <tr key={i.k} className="border-t border-border"><th scope="row" className="py-1 text-left font-normal">{i.t}</th><td className="py-1 text-right tabular-nums">{i.f(r.v[i.k])}{i.u} <span className="text-faint">({i.f(me.v[i.k])})</span></td></tr>)}
              </tbody></table>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-4"><ShareButton title={`${me.n} en Europa · DatoVivo`} text={`Las regiones europeas que más se parecen a ${me.n}: ${twins.map((t) => t.r.n).join(", ")}.`} /></div>
    </div>
  );
}
