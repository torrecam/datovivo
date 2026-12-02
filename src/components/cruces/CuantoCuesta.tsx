"use client";
import { useEffect, useMemo, useState } from "react";
import { ProvincePicker } from "@/components/viz/ProvincePicker";
import { ShareButton, syncUrl } from "@/components/viz/ShareButton";
import { MortgageInputs } from "./MortgageInputs";
import { getPlace, setPlace } from "@/lib/place";
import { cuota, supuestosDesdeUrl, SUPUESTOS_BASE, type Supuestos } from "@/lib/cruces/mortgage";

/** [código, nombre, provincia, alquiler, P25, P75, m², viviendas, renta hogar] */
export type Row = [string, string, string, number, number | null, number | null, number | null, number | null, number];
export type CuantoData = {
  munis: Row[]; provNames: Record<string, string>; tasado: Record<string, { v: number; q: string }>;
  euribor: { v: number; label: string }; rentYear: number; rentaYear: number | null;
  /** Municipio fijo (dentro de la ficha): sin selector ni lectura de la URL. */
  lock?: string;
};

const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const eur = (v: number) => `${n0.format(v)} €`;
const pct = (v: number) => `${n1.format(v * 100)} %`;
const tone = (p: number) => (p < 0.25 ? "var(--ok)" : p < 0.3 ? "var(--warn)" : "var(--danger)");
const verdict = (p: number) => (p < 0.25 ? "asumible" : p < 0.3 ? "al límite" : "sobreesfuerzo");

function Gauge({ p, label }: { p: number; label: string }) {
  const w = Math.min(p / 0.6, 1) * 100;
  return (
    <div className="mt-4" role="img" aria-label={`${label}: ${pct(p)} de los ingresos; el umbral de referencia es el 30 %`}>
      <div className="relative h-3 rounded-full bg-surface-2">
        <i className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${w}%`, background: tone(p) }} />
        <s className="absolute -inset-y-1.5 w-0.5 bg-text opacity-70" style={{ left: "50%" }} />
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-muted"><span className="absolute -translate-x-1/2" style={{ left: "50%" }}>30 %</span><span className="absolute right-0">60 %</span></div>
    </div>
  );
}

export function CuantoCuesta({ data }: { data: CuantoData }) {
  const by = useMemo(() => Object.fromEntries(data.munis.map((m) => [m[0], m])), [data.munis]);
  const base: Supuestos = { ...SUPUESTOS_BASE, euribor: data.euribor.v };
  const [code, setCode] = useState(data.lock ?? "26089");
  const [inc, setInc] = useState<number | null>(null);
  const [s, setS] = useState<Supuestos>(base);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const m = data.lock ?? q.get("m") ?? getPlace()?.m; if (m && /^\d{5}$/.test(m) && by[m]) setCode(m);
    const i = Number(q.get("i")); if (q.has("i") && Number.isFinite(i) && i >= 300 && i <= 20000) setInc(Math.round(i));
    setS(supuestosDesdeUrl(q, base));
    setMounted(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!mounted) return;
    const d = (k: keyof Supuestos) => (s[k] === base[k] ? null : s[k]);
    if (by[code] && !data.lock) setPlace({ m: code, n: by[code][1], p: by[code][2] });
    syncUrl({ m: data.lock ? null : code, i: inc, ent: d("entrada"), pla: d("plazo"), dif: d("diferencial"), eur: d("euribor"), gas: d("gastos") });
  }, [code, inc, s, mounted]); // eslint-disable-line react-hooks/exhaustive-deps

  const m = by[code] ?? data.munis[0];
  const [, name, prov, rent, p25, p75, m2, viv, rh] = m;
  const provName = data.provNames[prov] ?? prov;
  const incBase = rh / 12; const I = inc ?? incBase;
  const rp = rent / I;
  const t = data.tasado[prov];
  const price = t && m2 ? t.v * m2 : null;
  const q = price ? cuota(price * (1 - s.entrada / 100), s.euribor + s.diferencial, s.plazo) : null;
  const bp = q ? q / I : null;
  const upfront = price ? price * (s.entrada + s.gastos) / 100 : null;
  const saveYears = upfront ? upfront / (I * 0.1 * 12) : null;

  const effort = useMemo(() => data.munis.map((x) => x[3] / (x[8] / 12)).sort((a, b) => a - b), [data.munis]);
  const rankPct = Math.round((effort.filter((e) => e < rent / incBase).length / effort.length) * 100);
  const provList = useMemo(() => data.munis.filter((x) => x[2] === prov && (x[7] ?? 0) >= 100).map((x) => ({ x, e: x[3] / (x[8] / 12) })).sort((a, b) => b.e - a.e), [data.munis, prov]);
  const half = Math.min(6, provList.length >> 1);
  const options = useMemo(() => data.munis.map((x) => ({ code: x[0], name: x[1], hint: data.provNames[x[2]] })), [data.munis, data.provNames]);

  return (
    <div>
      <div className="card grid gap-4 p-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] sm:items-end">
        {data.lock ? <p className="font-display text-2xl font-bold">{name} <span className="text-base font-normal text-muted">· {provName}</span></p> : <ProvincePicker options={options} value={code} onChange={(c) => { setCode(c); setInc(null); }} label={`Tu municipio (${n0.format(data.munis.length)} con datos de alquiler y renta)`} size="lg" max={60} noun="municipio" accent="#6366f1" />}
        <div>
          <label htmlFor="cc-inc" className="mb-1 block text-sm text-muted">Ingresos netos del hogar al mes: <b className="text-text tabular-nums">{eur(I)}</b></label>
          <input id="cc-inc" type="range" min={600} max={8000} step={50} value={Math.round(I / 50) * 50} className="w-full accent-[#6366f1]"
            aria-valuetext={`${eur(I)} al mes`} onChange={(e) => setInc(Number(e.target.value))} />
          <p className="mt-1 text-[12.5px] text-muted">
            {inc == null ? `Por defecto, el hogar medio de ${name} (${eur(rh)} netos al año).` : <>Has puesto tus ingresos. <button type="button" className="underline text-accent" onClick={() => setInc(null)}>Volver al hogar medio ({eur(incBase)})</button></>}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2" aria-live="polite">
        <section className="card p-5" aria-labelledby="cc-alq">
          <h2 id="cc-alq" className="dv-eyebrow !text-muted">🏠 Alquilar · {eur(rent)}/mes</h2>
          <p className="dv-bignum mt-2 text-6xl sm:text-7xl" style={{ color: tone(rp) }}>{pct(rp)}</p>
          <p className="mt-1 text-muted">de los ingresos · <b className="text-text">{verdict(rp)}</b>{m2 ? ` · ${n0.format(m2)} m²` : ""}</p>
          {p25 && p75 ? <span className="mt-2 inline-block rounded-full bg-surface-2 px-2.5 py-0.5 text-[12.5px] font-semibold">La mitad, entre {eur(p25)} y {eur(p75)}</span> : null}
          <Gauge p={rp} label="Alquiler" />
        </section>
        <section className="card p-5" aria-labelledby="cc-hip">
          <h2 id="cc-hip" className="dv-eyebrow !text-muted">🔑 Comprar con hipoteca{q ? ` · ${eur(q)}/mes` : ""}</h2>
          {q && bp && price ? (
            <>
              <p className="dv-bignum mt-2 text-6xl sm:text-7xl" style={{ color: tone(bp) }}>{pct(bp)}</p>
              <p className="mt-1 text-muted">de los ingresos · <b className="text-text">{verdict(bp)}</b> · vivienda de {eur(price)}</p>
              <span className="mt-2 inline-block rounded-full bg-surface-2 px-2.5 py-0.5 text-[12.5px] font-semibold">Entrada y gastos: {eur(upfront!)}</span>
              <Gauge p={bp} label="Hipoteca" />
            </>
          ) : <p className="mt-3 text-muted">No hay valor tasado publicado para la provincia de {provName}.</p>}
        </section>
      </div>

      <dl className="card mt-4 grid grid-cols-2 divide-border lg:grid-cols-4 [&>div]:p-4">
        <div><dt className="text-[12.5px] text-muted">Renta neta media por hogar ({data.rentaYear})</dt><dd className="dv-bignum text-2xl">{eur(rh)}<span className="text-sm font-normal text-muted"> /año</span></dd></div>
        <div><dt className="text-[12.5px] text-muted">Viviendas en alquiler declaradas ({data.rentYear})</dt><dd className="dv-bignum text-2xl">{viv ? n0.format(viv) : "—"}</dd></div>
        <div><dt className="text-[12.5px] text-muted">Valor tasado medio en {provName} ({t?.q ?? "—"})</dt><dd className="dv-bignum text-2xl">{t ? `${n0.format(t.v)} €/m²` : "—"}</dd></div>
        <div><dt className="text-[12.5px] text-muted">Años ahorrando el 10 % para la entrada</dt><dd className="dv-bignum text-2xl">{saveYears ? n1.format(saveYears) : "—"}</dd></div>
      </dl>
      <p className="mt-3 text-[15px]">
        Para un hogar medio, alquilar en <b>{name}</b> cuesta más esfuerzo que en el <b>{rankPct} %</b> de los municipios con datos.
      </p>

      <div className="mt-4"><MortgageInputs value={s} onChange={setS} base={base} /></div>
      <div className="mt-3"><ShareButton title={`¿Cuánto cuesta vivir en ${name}? · DatoVivo`} text={`Alquilar en ${name} se lleva el ${pct(rp)} de los ingresos de un hogar medio.`} /></div>

      <section className="card mt-6 p-5" aria-labelledby="cc-sc">
        <h2 id="cc-sc" className="font-display text-xl font-bold tracking-tight">Todos los municipios de un vistazo</h2>
        <p className="mt-1 text-sm text-muted">Cada punto, un municipio. Sobre la línea naranja, el alquiler supera el 30 % de los ingresos. En violeta, {provName}.</p>
        {mounted ? <Scatter munis={data.munis} sel={m} prov={prov} /> : <div className="dv-skel mt-3 aspect-[1000/420] w-full" aria-hidden="true" />}
      </section>

      {provList.length >= 2 ? (
        <section className="card mt-6 p-5" aria-labelledby="cc-rk">
          <h2 id="cc-rk" className="font-display text-xl font-bold tracking-tight">Dónde cuesta más y menos en {provName}</h2>
          <p className="mt-1 text-sm text-muted">Municipios con 100 viviendas en alquiler o más.</p>
          <div className="mt-3 grid gap-6 sm:grid-cols-2">
            {[["Más esfuerzo", provList.slice(0, half)], ["Menos esfuerzo", provList.slice(-half).reverse()]].map(([title, list]) => (
              <div key={title as string}>
                <h3 className="text-sm font-semibold">{title as string}</h3>
                <ol className="mt-1 divide-y divide-border">
                  {(list as typeof provList).map(({ x, e }) => (
                    <li key={x[0]} className="flex justify-between gap-2 py-1.5 text-[14.5px]">
                      <button type="button" className={`text-left underline decoration-border underline-offset-2 hover:text-accent ${x[0] === code ? "font-bold" : ""}`} onClick={() => { setCode(x[0]); setInc(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{x[1]}</button>
                      <span className="tabular-nums text-muted">{pct(e)} · {eur(x[3])}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Scatter({ munis, sel, prov }: { munis: Row[]; sel: Row; prov: string }) {
  const W = 1000, H = 420, L = 52, R = 14, T = 16, B = 38, x0 = 15000, x1 = 80000, y0 = 150, y1 = 2000;
  const lx = (v: number) => L + (Math.log(v / x0) / Math.log(x1 / x0)) * (W - L - R);
  const ly = (v: number) => H - B - (Math.log(v / y0) / Math.log(y1 / y0)) * (H - T - B);
  const line: string[] = []; for (let v = x0; v <= x1; v *= 1.05) line.push(`${lx(v).toFixed(1)},${ly((v * 0.3) / 12).toFixed(1)}`);
  const pts = useMemo(() => munis.filter((m) => m[8] >= x0 && m[8] <= x1 && m[3] >= y0 && m[3] <= y1), [munis]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img"
      aria-label={`Dispersión de ${pts.length} municipios: renta neta media por hogar frente a alquiler mediano. ${sel[1]}: ${n0.format(sel[8])} € de renta y ${n0.format(sel[3])} € de alquiler.`}>
      <g fontSize="11" fill="var(--muted)">
        {[20000, 30000, 40000, 50000, 60000, 70000].map((v) => <g key={v}><line x1={lx(v)} x2={lx(v)} y1={T} y2={H - B} stroke="var(--border)" /><text x={lx(v)} y={H - B + 16} textAnchor="middle">{v / 1000} mil €</text></g>)}
        {[200, 300, 500, 800, 1200, 1800].map((v) => <g key={v}><line x1={L} x2={W - R} y1={ly(v)} y2={ly(v)} stroke="var(--border)" /><text x={L - 6} y={ly(v) + 4} textAnchor="end">{v} €</text></g>)}
        <text x={W - R} y={H - 4} textAnchor="end">renta neta media por hogar al año →</text>
        <text x={L + 4} y={T + 10}>↑ alquiler mediano al mes</text>
      </g>
      <polyline points={line.join(" ")} fill="none" stroke="#f97316" strokeWidth={2} strokeDasharray="6 5" />
      <text x={lx(17000)} y={ly((17000 * 0.3) / 12) - 8} fontSize="12" fill="#f97316">30 % de los ingresos</text>
      <g aria-hidden="true">
        {pts.map((m) => m[2] === prov ? null : <circle key={m[0]} cx={lx(m[8]).toFixed(1)} cy={ly(m[3]).toFixed(1)} r={2.2} fill="var(--faint)" opacity={0.3} />)}
        {pts.map((m) => m[2] !== prov ? null : <circle key={m[0]} cx={lx(m[8]).toFixed(1)} cy={ly(m[3]).toFixed(1)} r={3.3} fill="#6366f1" opacity={0.85} />)}
      </g>
      {sel[8] >= x0 && sel[8] <= x1 ? (
        <g>
          <circle cx={lx(sel[8])} cy={ly(sel[3])} r={9} fill="none" stroke="var(--text)" strokeWidth={2.5} />
          <text x={lx(sel[8]) + 13} y={ly(sel[3]) + 4} fontSize="14" fontWeight={700} fill="var(--text)">{sel[1]}</text>
        </g>
      ) : null}
    </svg>
  );
}
