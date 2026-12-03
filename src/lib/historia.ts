import "server-only";
import { getRadar, getVivienda, validMuni } from "@/lib/cruces/data";
import { vaciadoSnap, turismoSnap } from "@/lib/cruces/v8-data";
import { getIpc, getMig, huella, HUELLA_AXES, migOf } from "@/lib/cruces/v9-data";
import { getReloj, provName } from "@/lib/cruces/v10-data";
import { getCalor } from "@/lib/cruces/calor";
import { gemelos, viviendaOf } from "@/lib/cruces/ficha";
import { getLifeBase, getProvAgesSnapshot, PROV_CCAA } from "@/lib/viz/data";

const nf = (d: number) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" });
const HFMT: Record<string, (v: number) => string> = {
  renta: (v) => `${nf(0).format(v)} €`, alq: (v) => `${nf(0).format(v)} €`, esf: (v) => `${nf(0).format(v * 100)} %`, paro: (v) => `${nf(1).format(v)} %`,
  vt: (v) => `${nf(2).format(v)} %`, crec: (v) => `${v >= 0 ? "+" : "−"}${nf(0).format(Math.abs(v))} %`, emp: (v) => nf(1).format(v),
};
const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };

/**
 * Datos públicos de un municipio para «Tu historia»: solo depende del código INE (nunca de datos personales).
 * Lo que el usuario cuenta (año de nacimiento, alquiler, situación, hijos) se cruza en su navegador.
 */
export async function historiaData(raw: string | null) {
  const R = getRadar();
  const code = validMuni(raw, R.munis); if (!code) return null;
  const r = R.munis[code]; const prov = r[1];
  const [ipc, reloj, mig, life] = await Promise.all([getIpc(), getReloj(), getMig(), getLifeBase()]);
  const V = vaciadoSnap(), Vi = getVivienda(), K = getCalor(), A = getProvAgesSnapshot(), T = turismoSnap();
  const viv = viviendaOf(code); const L = R.months.length - 1;

  const popRow = V.munis[code]?.[2] ?? null;
  const paro = r[3].map((x) => (x != null && x >= 0 ? x : null));
  const last = paro[L], prevY = paro[L - 12];

  const M = migOf(mig, prov); const my = M.years.at(-1);
  const k = K.prov[prov];
  const ccaa = PROV_CCAA[prov]; const sal = life.salaries[ccaa] ?? life.salaries["00"];
  const ages = A.ages[prov];
  const tw = gemelos(code, 1)[0];
  const H = huella(); const pct = H.pct[code]; const vals = H.vals[code];

  return {
    code, name: r[0], prov, provName: provName(prov),
    pop: popRow && popRow.filter((x) => x != null).length >= 5 ? { years: V.years, v: popRow, src: "INE, padrón municipal" } : null,
    popNow: r[2], popYear: R.pobYear,
    ages: ages ? { date: A.date, H: ages.H, M: ages.M, src: "INE, Estadística Continua de Población" } : null,
    rent: viv ? { med: viv[3], year: Vi.rentYear, es: median(Vi.munis.map((x) => x[3])), renta: viv[8], rentaYear: Vi.rentaYear, hist: r[6], src: "MIVAU (SERPAVI) e INE (Atlas de Distribución de Renta)" } : null,
    sal: sal ? { med: sal.med, year: life.salYear, src: "INE, Encuesta de Estructura Salarial" } : null,
    ipc: { s: ipc.s, src: "INE, IPC (tasa anual)" },
    paro: last != null ? {
      month: R.months[L], v: last, months: R.months, s: paro,
      yoy: prevY != null && prevY > 0 ? (last / prevY - 1) * 100 : null,
      per100: r[2] ? (last / r[2]) * 100 : null, es100: (R.es.paro[L] / R.es.pop) * 100, src: "SEPE, paro registrado",
    } : null,
    mig: my ? { year: my.y, tin: my.tin, tout: my.tout, top: my.inn.slice(0, 5).map(([c, v]) => [M.names[c] ?? c, v] as [string, number]), src: "INE, Estadística de Migraciones" } : null,
    heat: k ? { cap: k.cap, first: K.first, series: k.series, d35a: k.d35a, d35b: k.d35b, src: "Open-Meteo, reanálisis ERA5 (Copernicus)" } : null,
    reloj: reloj.b[prov] ? { m: reloj.m, b: reloj.b[prov], d: reloj.d[prov], src: "INE, Estadística de Nacimientos y Defunciones (EMN/EDeS)" } : null,
    twin: tw ? { code: tw.code, name: R.munis[tw.code]?.[0] ?? tw.code, provName: provName(tw.code.slice(0, 2)), sim: tw.sim, src: "Cálculo de Powstats con INE, MIVAU y SEPE" } : null,
    huella: pct && HUELLA_AXES.filter((a) => pct[a.k] != null).length >= 4 ? {
      axes: HUELLA_AXES.map((a) => a.l), v: HUELLA_AXES.map((a) => pct[a.k] ?? null),
      raw: HUELLA_AXES.map((a) => { const x = vals?.[a.k]; return x == null ? "—" : HFMT[a.k](x); }),
      med: HUELLA_AXES.map((a) => (H.med[a.k] == null ? "—" : HFMT[a.k](H.med[a.k]!))),
      tPeriod: T.periods.at(-1), src: "Percentiles de Powstats con INE, MIVAU y SEPE",
    } : null,
  };
}
export type HistoriaData = NonNullable<Awaited<ReturnType<typeof historiaData>>>;
