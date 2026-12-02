import "server-only";
import { getRadar, getVivienda, type MuniRow } from "./data";

/** Provincia → región NUTS 2 de Eurostat (comunidad o ciudad autónoma). */
export const PROV_NUTS2: Record<string, string> = {
  "15": "ES11", "27": "ES11", "32": "ES11", "36": "ES11", "33": "ES12", "39": "ES13", "01": "ES21", "20": "ES21", "48": "ES21", "31": "ES22", "26": "ES23",
  "22": "ES24", "44": "ES24", "50": "ES24", "28": "ES30", "05": "ES41", "09": "ES41", "24": "ES41", "34": "ES41", "37": "ES41", "40": "ES41", "42": "ES41",
  "47": "ES41", "49": "ES41", "02": "ES42", "13": "ES42", "16": "ES42", "19": "ES42", "45": "ES42", "06": "ES43", "10": "ES43", "08": "ES51", "17": "ES51",
  "25": "ES51", "43": "ES51", "03": "ES52", "12": "ES52", "46": "ES52", "07": "ES53", "04": "ES61", "11": "ES61", "14": "ES61", "18": "ES61", "21": "ES61",
  "23": "ES61", "29": "ES61", "41": "ES61", "30": "ES62", "51": "ES63", "52": "ES64", "35": "ES70", "38": "ES70",
};

export const GEMELO_MIN_POP = 1000;
const FEATS = ["población (escala logarítmica)", "renta neta por hogar", "alquiler mediano", "parados por 100 habitantes", "esfuerzo del alquiler"];
type Pool = { codes: string[]; z: Record<string, number[]> };
let pool: Pool | null = null;
/** Municipios comparables: con alquiler (SERPAVI), renta (ADRH), padrón y paro publicados, y al menos 1.000 habitantes. */
function getPool(): Pool {
  if (pool) return pool;
  const R = getRadar(), V = getVivienda(), L = R.months.length - 1;
  const raw: Record<string, number[]> = {};
  for (const m of V.munis) {
    const r = R.munis[m[0]]; const pop = r?.[2]; const paro = r?.[3][L];
    if (!r || !pop || pop < GEMELO_MIN_POP || paro == null || paro < 0) continue;
    raw[m[0]] = [Math.log(pop), m[8], m[3], (paro / pop) * 100, m[3] / (m[8] / 12)];
  }
  const codes = Object.keys(raw); const k = FEATS.length;
  const mu = Array.from({ length: k }, (_, i) => codes.reduce((s, c) => s + raw[c][i], 0) / codes.length);
  const sd = Array.from({ length: k }, (_, i) => Math.sqrt(codes.reduce((s, c) => s + (raw[c][i] - mu[i]) ** 2, 0) / codes.length) || 1);
  pool = { codes, z: Object.fromEntries(codes.map((c) => [c, raw[c].map((v, i) => (v - mu[i]) / sd[i])])) };
  return pool;
}
/** Los municipios de OTRAS provincias más parecidos (distancia euclídea entre los cinco rasgos estandarizados). */
export function gemelos(code: string, n = 3) {
  const P = getPool(); const me = P.z[code]; if (!me) return [];
  return P.codes.filter((c) => c.slice(0, 2) !== code.slice(0, 2))
    .map((c) => ({ c, d: Math.sqrt(P.z[c].reduce((s, v, i) => s + (v - me[i]) ** 2, 0)) }))
    .sort((a, b) => a.d - b.d).slice(0, n).map((x) => ({ code: x.c, sim: Math.round(100 / (1 + x.d)) }));
}
export const GEMELO_FEATS = FEATS;
export const viviendaOf = (code: string): MuniRow | undefined => getVivienda().munis.find((x) => x[0] === code);
