"use client";
import { getPlace } from "@/lib/place";
import { useEffect, useMemo, useState } from "react";
import type { LifeBase, ProvAges } from "@/lib/viz/data";
import { f0, f1, fEur } from "./fmt";
import { ProvincePicker } from "./ProvincePicker";

const CCAA: Record<string, string> = {
  "00": "España", "01": "Andalucía", "02": "Aragón", "03": "Asturias", "04": "Illes Balears", "05": "Canarias", "06": "Cantabria",
  "07": "Castilla y León", "08": "Castilla-La Mancha", "09": "Cataluña", "10": "Comunitat Valenciana", "11": "Extremadura", "12": "Galicia",
  "13": "Comunidad de Madrid", "14": "Región de Murcia", "15": "Comunidad Foral de Navarra", "16": "País Vasco", "17": "La Rioja", "18": "Ceuta", "19": "Melilla",
};

export type LifeProps = {
  ages: ProvAges; life: Pick<LifeBase, "ex" | "sv" | "mortYear" | "salaries" | "salYear" | "ipc" | "ipcAlq">;
  provinces: { code: string; name: string }[]; provCcaa: Record<string, string>;
  /** Provincia fija (dentro de la ficha). */
  lock?: string;
};

/** Percentil aproximado: interpolación lineal entre los percentiles publicados (P10, P25, P50, P75, P90); colas extrapoladas. */
function percentile(s: number, t: LifeBase["salaries"][string]) {
  const pts: [number, number][] = [[0, t.p10 * 0.35], [10, t.p10], [25, t.q1], [50, t.med], [75, t.q3], [90, t.p90], [99, t.p90 * 2.3]];
  if (s <= pts[0][1]) return 0;
  for (let i = 1; i < pts.length; i++) if (s <= pts[i][1]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return x0 + ((s - y0) / (y1 - y0)) * (x1 - x0); }
  return 99.5;
}

export function LifeInData({ ages, life, provinces, provCcaa, lock }: LifeProps) {
  const refYear = Number((ages.date ?? "2026").slice(0, 4));
  // los campos guardan el texto tal cual (se puede borrar y reescribir); el cálculo usa el último valor válido
  const [byTxt, setByTxt] = useState("1990");
  const [salTxt, setSalTxt] = useState("26000");
  const [sinceTxt, setSinceTxt] = useState("2010");
  const [sex, setSex] = useState<"H" | "M">("H");
  const [prov, setProv] = useState(lock ?? "26");
  // solo la provincia puede venir en el enlace (desde la portada); el resto de datos nunca sale del navegador
  useEffect(() => { if (lock) return; const p = new URLSearchParams(window.location.search).get("p") ?? getPlace()?.p ?? null; if (p && provinces.some((x) => x.code === p)) setProv(p); }, [provinces, lock]);
  const months = useMemo(() => Object.keys(life.ipc).sort(), [life.ipc]);
  const firstY = Number(months[0].slice(0, 4)), lastM = months[months.length - 1];
  const num = (t: string, lo: number, hi: number, d: number) => { const v = Number(t.replace(/\./g, "").replace(",", ".")); return t.trim() !== "" && Number.isFinite(v) && v >= lo && v <= hi ? v : d; };
  const by = Math.round(num(byTxt, refYear - 110, refYear, 1990));
  const sal = num(salTxt, 0, 1e7, 0);
  const since = Math.round(num(sinceTxt, firstY, 2100, 2010));
  const byBad = byTxt.trim() !== "" && num(byTxt, refYear - 110, refYear, -1) < 0;
  const age = refYear - by, a = Math.min(100, Math.max(0, age)), valid = age >= 0 && age <= 110;
  const nat = ages.ages["00"], loc = ages.ages[prov];
  const tot = (g: { H: number[]; M: number[] }, i: number) => g.H[i] + g.M[i];
  const all = nat.H.map((_, i) => tot(nat, i));
  const n = all[a], nLoc = loc ? tot(loc, a) : 0;
  const rank = all.filter((v) => v > n).length + 1;
  const provShare = loc ? loc.H.reduce((s, v, i) => s + v + loc.M[i], 0) / all.reduce((s, v) => s + v, 0) : 0;
  const pname = provinces.find((p) => p.code === prov)?.name ?? "";

  const ex = life.ex[sex][a], total = a + ex;
  const surv = (to: number) => (to >= a ? (life.sv[sex][Math.min(100, to)] / life.sv[sex][a]) * 100 : null);

  const ccaa = provCcaa[prov];
  const salKey = life.salaries[ccaa] ? ccaa : "00";
  const tab = life.salaries[salKey];
  const p = percentile(sal, tab);
  const place = CCAA[salKey];

  const s0 = Math.min(Math.max(since, firstY), Number(lastM.slice(0, 4)) - 1), ym0 = `${s0}-01`;
  const g = life.ipc[lastM] / life.ipc[ym0], r = life.ipcAlq[lastM] / life.ipcAlq[ym0];
  const mm = months.filter((m) => m >= ym0);
  const gs = mm.map((m) => (life.ipc[m] / life.ipc[ym0]) * 100), rs = mm.map((m) => (life.ipcAlq[m] / life.ipcAlq[ym0]) * 100);
  const mx = Math.max(...gs, ...rs), mn = Math.min(...gs, ...rs), CW = 520, CH = 160;
  const yOf = (v: number) => CH - 16 - ((v - mn) / (mx - mn || 1)) * (CH - 38);
  const pth = (s: number[]) => "M" + s.map((v, i) => `${((i / (s.length - 1)) * (CW - 8) + 4).toFixed(1)},${yOf(v).toFixed(1)}`).join("L");
  const lastLabel = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${lastM}-01T00:00:00Z`));

  const W = 520, Hh = 130, bw = W / 101, maxv = Math.max(...all);
  const sc = (v: number) => Math.min(100, Math.max(0, ((v - tab.p10 * 0.6) / (tab.p90 * 1.25 - tab.p10 * 0.6)) * 100));
  const qs: [string, number][] = [["P10", tab.p10], ["P25", tab.q1], ["Mediana", tab.med], ["P75", tab.q3], ["P90", tab.p90]];

  const Card = ({ n: num, title, children, eyebrow }: { n: number; title: React.ReactNode; eyebrow: string; children: React.ReactNode }) => (
    <section className="card p-5"><p className="dv-eyebrow">{num} · {eyebrow}</p><h2 className="font-display mt-1 text-2xl font-bold tracking-tight">{title}</h2>{children}</section>
  );

  return (
    <div>
      <form className="card grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-5" onSubmit={(e) => e.preventDefault()} autoComplete="off">
        <label className="text-sm text-muted">Año de nacimiento
          <input className="dv-field mt-1" type="text" inputMode="numeric" maxLength={4} value={byTxt} aria-invalid={byBad} aria-describedby="by-help" onChange={(e) => setByTxt(e.target.value.replace(/\D/g, ""))} />
          <span id="by-help" className={`mt-1 block text-[12px] ${byBad ? "text-danger" : "text-faint"}`}>{byBad ? `Entre ${refYear - 110} y ${refYear}` : "Ej.: 1990"}</span>
        </label>
        <fieldset className="text-sm text-muted"><legend className="mb-1">Sexo</legend>
          <div className="flex gap-2" role="group" aria-label="Sexo">
            <button type="button" className="dv-chip py-2" aria-pressed={sex === "H"} onClick={() => setSex("H")}>Hombre</button>
            <button type="button" className="dv-chip py-2" aria-pressed={sex === "M"} onClick={() => setSex("M")}>Mujer</button>
          </div>
        </fieldset>
        {lock ? null : <ProvincePicker label="Provincia" options={provinces} value={prov} onChange={setProv} className="text-sm" />}
        <label className="text-sm text-muted">Sueldo bruto anual (€)
          <input className="dv-field mt-1" type="text" inputMode="numeric" value={salTxt} aria-describedby="sal-help" onChange={(e) => setSalTxt(e.target.value.replace(/[^\d.]/g, ""))} />
          <span id="sal-help" className="mt-1 block text-[12px] text-faint">Antes de impuestos, todo el año</span>
        </label>
        <label className="text-sm text-muted">Comparar precios desde
          <input className="dv-field mt-1" type="text" inputMode="numeric" maxLength={4} value={sinceTxt} aria-describedby="since-help" onChange={(e) => setSinceTxt(e.target.value.replace(/\D/g, ""))} />
          <span id="since-help" className="mt-1 block text-[12px] text-faint">Desde {firstY}</span>
        </label>
        <p className="text-[12.5px] text-faint sm:col-span-2 lg:col-span-5">🔒 Todo se calcula en tu navegador. DatoVivo no envía, guarda ni registra estos datos: si recargas la página, desaparecen.</p>
      </form>

      <div aria-live="polite" className="sr-only">{valid ? `Tienes ${age} años; te quedan de media ${f1(ex)} años; tu sueldo supera al ${Math.round(p)} % de los asalariados de ${place}.` : ""}</div>
      {!valid ? <p className="card mt-4 p-5">Introduce un año de nacimiento entre {refYear - 100} y {refYear}.</p> : (
        <>
          <section className="dv-glow card mt-4 p-6">
            <p className="dv-eyebrow">Tu ficha</p>
            <p className="font-display mt-2 text-2xl font-bold leading-snug tracking-tight sm:text-4xl">
              Tienes <span className="dv-grad">{age} años</span> y eres una de las <span className="dv-grad">{f0(nLoc)}</span> personas de tu edad en {pname}.
            </p>
            <p className="mt-3 text-[15px] text-muted">
              Te quedan, de media, <b className="text-text">{f1(ex)} años</b> (hasta ~{Math.round(refYear + ex)}). Tu sueldo supera al <b className="text-text">~{Math.round(p)} %</b> de los asalariados de {place}. Lo que costaba 100 € en enero de {s0} cuesta hoy <b className="text-text">{f0(100 * g)} €</b>.
            </p>
          </section>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card n={1} eyebrow="Tu generación" title={<>Sois {f0(n)} en España</>}>
              <p className="mt-1 text-[14.5px] text-muted">Personas de <b className="text-text">{a}{a === 100 ? " o más" : ""} años</b> a 1 de enero de {refYear}. En {pname}: <b className="text-text">{f0(nLoc)}</b> ({f1((nLoc / n) * 100)} % de tu quinta; la provincia reúne el {f1(provShare * 100)} % de la población).</p>
              <svg viewBox={`0 0 ${W} ${Hh}`} className="mt-3 h-auto w-full text-text" role="img" aria-label="Personas por edad en España">
                {all.map((v, i) => <rect key={i} x={i * bw + 0.4} y={Hh - 18 - (v / maxv) * (Hh - 30)} width={bw - 0.8} height={(v / maxv) * (Hh - 30)} rx={1} fill={i === a ? "var(--viz-warm)" : "var(--accent)"} opacity={i === a ? 1 : 0.42} />)}
                <text x={a * bw + bw / 2} y={11} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--viz-warm)">tú</text>
                <text x={0} y={Hh - 4} fontSize={10} fill="currentColor" opacity={0.6}>0 años</text>
                <text x={W} y={Hh - 4} textAnchor="end" fontSize={10} fill="currentColor" opacity={0.6}>100+</text>
              </svg>
              <p className="mt-2 text-[14px] text-muted">Tu edad es la <b className="text-text">n.º {rank}</b> más numerosa de 101. {sex === "H" ? "Hombres" : "Mujeres"} de tu edad: <b className="text-text">{f0(nat[sex][a])}</b> en España{loc ? <> y <b className="text-text">{f0(loc[sex][a])}</b> en {pname}</> : null}.</p>
            </Card>

            <Card n={2} eyebrow="Tu cuenta atrás" title={<>Te quedan ~{f1(ex)} años</>}>
              <div className="mt-3 flex h-9 overflow-hidden rounded-full text-[12.5px] font-semibold">
                <div className="flex items-center whitespace-nowrap px-3" style={{ width: `${(a / total) * 100}%`, background: "linear-gradient(90deg,var(--series-b),var(--accent))", color: "#04201c" }}>vividos · {a}</div>
                <div className="flex items-center whitespace-nowrap bg-surface-2 px-3 text-muted" style={{ width: `${(ex / total) * 100}%` }}>por vivir · {f1(ex)}</div>
              </div>
              <p className="mt-2 text-[14.5px] text-muted">Esperanza de vida a tu edad ({sex === "H" ? "hombre" : "mujer"}, tabla de mortalidad de España {life.mortYear}): llegarías de media a los <b className="text-text">{f1(total)}</b> años.</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[80, 90, 100].map((t) => { const s = surv(t); return (
                  <div key={t} className="rounded-xl bg-surface-2 p-3"><small className="block text-[12px] text-muted">Llegar a los {t}</small><b className="dv-bignum text-2xl">{s == null ? "–" : t === 100 ? `${f1(s)} %` : `${f0(s)} %`}</b></div>
                ); })}
              </div>
              <p className="mt-2 text-[12.5px] text-faint">Probabilidades según la tabla de mortalidad de {life.mortYear} para toda España; no incluyen la mejora futura de la longevidad ni diferencias por provincia o hábitos.</p>
            </Card>

            <Card n={3} eyebrow="Tu sueldo en el reparto" title={<>Ganas más que ~{Math.round(p)} de cada 100</>}>
              <p className="mt-1 text-[14.5px] text-muted">Asalariados de {place}, ganancia bruta anual {life.salYear}. Mediana: <b className="text-text">{fEur(tab.med)}</b> · media: <b className="text-text">{fEur(tab.mean)}</b>.</p>
              <div className="relative mx-2 mb-2 mt-12 h-16">
                <div className="absolute inset-x-0 top-0 h-3 rounded-full" style={{ background: "linear-gradient(90deg,#f59e0b,#14b8a6 50%,#6366f1)" }} />
                {qs.map(([k, v], i) => (
                  <div key={k} className="absolute -translate-x-1/2 text-center text-[11px] leading-tight text-muted" style={{ left: `${sc(v)}%`, top: i % 2 ? 30 : 16 }}>
                    <i className="mx-auto mb-0.5 block h-2 w-px bg-current" />{k}<br />{f0(v / 1000)} mil
                  </div>
                ))}
                <div className="absolute -top-9 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-bold" style={{ left: `${sc(sal)}%`, background: "var(--viz-warm)", color: "#1a1206" }}>
                  tú · {fEur(sal)}
                </div>
                <i className="absolute -top-2 h-7 w-0.5 -translate-x-1/2" style={{ left: `${sc(sal)}%`, background: "var(--viz-warm)" }} />
              </div>
              <p className="text-[14px] text-muted">Estás {sal > tab.mean ? "por encima" : "por debajo"} de la media ({fEur(tab.mean)}, que sube por los sueldos más altos) y {sal > tab.med ? "por encima" : "por debajo"} de la mediana.</p>
            </Card>

            <Card n={4} eyebrow={`Tu euro desde enero de ${s0}`} title={<>Tu sueldo, en euros de {s0}: {fEur(sal / g)}</>}>
              <p className="mt-1 text-[14.5px] text-muted">Hasta {lastLabel}, los precios han subido un <b className="text-text">{f0((g - 1) * 100)} %</b> (IPC general) y el alquiler, un <b className="text-text">{f0((r - 1) * 100)} %</b> (IPC de vivienda en alquiler, que mide todos los contratos vigentes, no solo los nuevos).</p>
              <svg viewBox={`0 0 ${CW} ${CH}`} className="mt-3 h-auto w-full text-text" role="img" aria-label="IPC general y de alquiler">
                <line x1={4} x2={CW - 4} y1={yOf(100)} y2={yOf(100)} stroke="currentColor" opacity={0.2} strokeDasharray="3 4" />
                <path d={pth(gs)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
                <path d={pth(rs)} fill="none" stroke="var(--series-b)" strokeWidth={2.4} strokeDasharray="5 3" />
                <text x={CW - 6} y={yOf(gs[gs.length - 1]) + (gs[gs.length - 1] >= rs[rs.length - 1] ? -7 : 15)} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent)">precios {f0(gs[gs.length - 1])}</text>
                <text x={CW - 6} y={yOf(rs[rs.length - 1]) + (rs[rs.length - 1] > gs[gs.length - 1] ? -7 : 15)} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--series-b)">alquiler {f0(rs[rs.length - 1])}</text>
                <text x={4} y={CH - 2} fontSize={10} fill="currentColor" opacity={0.6}>enero de {s0} = 100</text>
              </svg>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-surface-2 p-3"><small className="block text-[12px] text-muted">Para comprar lo mismo que con {fEur(sal)} en {s0}</small><b className="dv-bignum text-2xl">{fEur(sal * g)}</b></div>
                <div className="rounded-xl bg-surface-2 p-3"><small className="block text-[12px] text-muted">Mismo cálculo con el alquiler</small><b className="dv-bignum text-2xl">{fEur(sal * r)}</b></div>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
