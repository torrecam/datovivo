"use client";
import { getPlace } from "@/lib/place";
import { useEffect, useMemo, useState } from "react";
import { ProvincePicker } from "@/components/viz/ProvincePicker";
import { ShareButton, syncUrl } from "@/components/viz/ShareButton";
import { CompareLineChart } from "@/components/charts-lazy";
import { DataTable } from "@/components/DataTable";
import { MortgageInputs } from "./MortgageInputs";
import { cuota, supuestosDesdeUrl, SUPUESTOS_BASE, type Supuestos } from "@/lib/cruces/mortgage";

export type HipotecaData = {
  prov: Record<string, { n: string; rent: Record<string, number>; m2: Record<string, number> }>;
  tasado: Record<string, Record<string, number>>; // provincia → "AAAA-T" → €/m²
  euribor: Record<string, number>; ipc: Record<string, number>; ipcAlq: Record<string, number>;
  rentYear: number; lastEuribor: { k: string; v: number }; lastIpc: string;
  /** Provincia fija (dentro de la ficha). */
  lock?: string;
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const eur = (v: number) => `${n0.format(v)} €`;
const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const yearAvg = (o: Record<string, number>, y: number) => avg(Object.entries(o).filter(([k]) => k.startsWith(`${y}-`)).map(([, v]) => v));

export function Hipoteca({ data }: { data: HipotecaData }) {
  const base: Supuestos = { ...SUPUESTOS_BASE, euribor: data.lastEuribor.v };
  const [p, setP] = useState(data.lock && data.prov[data.lock] && data.tasado[data.lock] ? data.lock : "26");
  const [m2Txt, setM2Txt] = useState<string | null>(null);
  const [s, setS] = useState<Supuestos>(base);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const pp = data.lock ?? q.get("p") ?? getPlace()?.p ?? null; if (pp && /^\d{2}$/.test(pp) && data.prov[pp] && data.tasado[pp]) setP(pp);
    const m = Number(q.get("m2")); if (q.has("m2") && m >= 20 && m <= 300) setM2Txt(String(Math.round(m)));
    setS(supuestosDesdeUrl(q, base)); setMounted(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const P = data.prov[p];
  const m2Def = P.m2[data.rentYear] ?? 80;
  const m2n = Number(m2Txt);
  const m2 = m2Txt != null && m2n >= 20 && m2n <= 300 ? m2n : m2Def;
  useEffect(() => {
    if (!mounted) return;
    const d = (k: keyof Supuestos) => (s[k] === base[k] ? null : s[k]);
    syncUrl({ p: data.lock ? null : p, m2: m2 === m2Def ? null : m2, ent: d("entrada"), pla: d("plazo"), dif: d("diferencial"), eur: d("euribor"), gas: d("gastos") });
  }, [p, m2, s, mounted]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo(() => {
    const out: { y: number; tas: number; eur: number; cuota: number; alq: number; est: boolean }[] = [];
    const alqBase = yearAvg(data.ipcAlq, data.rentYear)!;
    const yNow = Number(data.lastEuribor.k.slice(0, 4));
    for (let y = 2011; y <= yNow; y++) {
      const tas = avg(Object.entries(data.tasado[p] ?? {}).filter(([k]) => k.startsWith(`${y}-`)).map(([, v]) => v));
      const e = yearAvg(data.euribor, y);
      if (tas == null || e == null) continue;
      let alq: number | null = null; let est = false;
      const r = P.rent[y], rm2 = P.m2[y];
      if (r && rm2) alq = (r / rm2) * m2;
      else if (y > data.rentYear) { const ia = yearAvg(data.ipcAlq, y); const r0 = P.rent[data.rentYear], m0 = P.m2[data.rentYear]; if (ia && r0 && m0) { alq = (r0 / m0) * m2 * (ia / alqBase); est = true; } }
      if (alq == null) continue;
      // Hipoteca firmada ese año: Euríbor medio del año (o el del supuesto en el año en curso) + diferencial
      const rate = (y === yNow ? s.euribor : e) + s.diferencial;
      out.push({ y, tas, eur: e, cuota: cuota(tas * m2 * (1 - s.entrada / 100), rate, s.plazo), alq, est });
    }
    return out;
  }, [p, m2, s, data, P]);

  const now = rows[rows.length - 1];
  const tasLastK = Object.keys(data.tasado[p] ?? {}).sort((a, b) => { const [ya, qa] = a.split("-").map(Number); const [yb, qb] = b.split("-").map(Number); return ya - yb || qa - qb; }).pop();
  const tasLast = tasLastK ? data.tasado[p][tasLastK] : null;
  const priceNow = tasLast ? tasLast * m2 : null;
  const loan = priceNow ? priceNow * (1 - s.entrada / 100) : 0;
  const qNow = priceNow ? cuota(loan, s.euribor + s.diferencial, s.plazo) : null;
  const ipcNow = data.ipcAlq[data.lastIpc]; const alqNow = P.rent[data.rentYear] && P.m2[data.rentYear] && ipcNow ? (P.rent[data.rentYear] / P.m2[data.rentYear]) * m2 * (ipcNow / yearAvg(data.ipcAlq, data.rentYear)!) : null;
  const upfront = priceNow ? priceNow * (s.entrada + s.gastos) / 100 : null;
  const interest = qNow ? qNow * s.plazo * 12 - loan : null;
  const cheaper = rows.filter((r) => r.cuota < r.alq).map((r) => r.y);
  const first = rows[0];
  const ipcG0 = first ? yearAvg(data.ipc, first.y) : null; const ipcG1 = data.ipc[data.lastIpc];

  return (
    <div>
      <div className="card grid gap-4 p-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:items-end">
        {data.lock ? <div><p className="text-sm text-muted">Precios de la provincia</p><p className="font-display text-2xl font-bold">{P.n}</p></div> : <ProvincePicker options={Object.entries(data.prov).filter(([c]) => data.tasado[c]).map(([code, x]) => ({ code, name: x.n }))} value={p}
          onChange={(c) => { setP(c); setM2Txt(null); }} label="Tu provincia" size="lg" accent="#f59e0b" />}
        <div>
          <label htmlFor="hp-m2" className="mb-1 block text-sm text-muted">Superficie de la vivienda (m²)</label>
          <input id="hp-m2" type="text" inputMode="numeric" className="dv-field tabular-nums" value={m2Txt ?? String(m2Def)} aria-describedby="hp-m2-h" aria-invalid={m2Txt != null && m2 !== m2n ? true : undefined}
            onChange={(e) => setM2Txt(e.target.value)} />
          <p id="hp-m2-h" className="mt-1 text-[12px] text-faint">Por defecto, la superficie mediana alquilada en {P.n} ({m2Def} m²). Entre 20 y 300.</p>
        </div>
      </div>

      {qNow && alqNow && now ? (
        <section className="mt-4 grid gap-4 md:grid-cols-3" aria-live="polite" aria-label="Comparación con los datos más recientes">
          <div className="card p-5">
            <p className="dv-eyebrow !text-muted">🔑 Cuota de una hipoteca nueva hoy</p>
            <p className="dv-bignum mt-2 text-5xl text-[var(--viz-warm)]">{eur(qNow)}<span className="text-lg font-normal text-muted">/mes</span></p>
            <p className="mt-1 text-sm text-muted">Vivienda de {m2} m² a {n0.format(tasLast!)} €/m² = {eur(priceNow!)}; préstamo de {eur(loan)} al {n1.format(s.euribor + s.diferencial)} % a {s.plazo} años.</p>
          </div>
          <div className="card p-5">
            <p className="dv-eyebrow !text-muted">🏠 Alquiler estimado hoy</p>
            <p className="dv-bignum mt-2 text-5xl text-accent">{eur(alqNow)}<span className="text-lg font-normal text-muted">/mes</span></p>
            <p className="mt-1 text-sm text-muted">Alquiler mediano por m² de {P.n} en {data.rentYear}, actualizado con el IPC de alquiler de vivienda hasta {data.lastIpc.replace("-", "/")}.</p>
          </div>
          <div className="card p-5">
            <p className="dv-eyebrow !text-muted">⚖️ Balance</p>
            <p className="dv-bignum mt-2 text-4xl">{qNow < alqNow ? `Comprar: −${eur(alqNow - qNow)}` : `Alquilar: −${eur(qNow - alqNow)}`}<span className="text-base font-normal text-muted">/mes</span></p>
            <p className="mt-1 text-sm text-muted">Pero comprar exige reunir <b className="text-text">{eur(upfront!)}</b> al contado y pagar unos <b className="text-text">{eur(interest!)}</b> de intereses en toda la vida del préstamo (si el Euríbor no cambiara).</p>
          </div>
        </section>
      ) : null}

      <div className="mt-4"><MortgageInputs value={s} onChange={setS} base={base} /></div>
      <div className="mt-3"><ShareButton title={`Hipoteca contra alquiler en ${P.n} · DatoVivo`} text={qNow && alqNow ? `En ${P.n}, una hipoteca nueva para ${m2} m² sale por ${eur(qNow)}/mes y el alquiler por ${eur(alqNow)}/mes.` : undefined} /></div>

      <section className="card mt-6 p-5" aria-labelledby="hp-evo">
        <h2 id="hp-evo" className="font-display text-xl font-bold tracking-tight">¿Qué salía más barato cada año en {P.n}?</h2>
        <p className="mt-1 text-sm text-muted">
          Cuota mensual de una hipoteca firmada ese año (valor tasado medio del año y Euríbor medio del año, con tus supuestos) frente al alquiler mediano de una vivienda de {m2} m².
          {cheaper.length ? ` La cuota fue más baja que el alquiler en ${cheaper.length} de ${rows.length} años (${cheaper[0]}${cheaper.length > 1 ? `–${cheaper[cheaper.length - 1]}` : ""}).` : " El alquiler fue más barato todos los años."}
          {first && now && ipcG0 && ipcG1 ? ` Desde ${first.y}, la cuota ha cambiado un ${n1.format((now.cuota / first.cuota - 1) * 100)} %, el alquiler un ${n1.format((now.alq / first.alq - 1) * 100)} % y los precios en general (IPC) un ${n1.format((ipcG1 / ipcG0 - 1) * 100)} %.` : ""}
        </p>
        <CompareLineChart data={rows.map((r) => ({ year: r.est ? `${r.y}*` : String(r.y), cuota: Math.round(r.cuota), alquiler: Math.round(r.alq) }))} xKey="year" decimals={0} unit="€/mes"
          series={[{ key: "cuota", name: "Cuota de la hipoteca", color: "var(--viz-warm)" }, { key: "alquiler", name: "Alquiler", color: "var(--series-a)", dashed: true }]}
          ariaLabel={`Cuota de hipoteca frente a alquiler en ${P.n} de ${first?.y} a ${now?.y}`} />
        <p className="mt-1 text-[12.5px] text-faint">* Alquiler estimado con el IPC de alquiler de vivienda (SERPAVI llega hasta {data.rentYear}). El último año usa el Euríbor de tus supuestos.</p>
        <DataTable caption={`Hipoteca y alquiler en ${P.n}, por año`} columns={["Año", "Valor tasado (€/m²)", "Euríbor medio (%)", "Cuota (€/mes)", "Alquiler (€/mes)"]}
          rows={rows.map((r) => [r.est ? `${r.y}*` : r.y, n0.format(r.tas), n1.format(r.eur), n0.format(r.cuota), n0.format(r.alq)])} />
      </section>
    </div>
  );
}
