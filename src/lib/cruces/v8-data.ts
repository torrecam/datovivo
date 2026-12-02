import "server-only";
import { cache } from "react";
import * as v8 from "./v8.mjs";
import gastoSnap from "@/data/cruces/gasto.json";
import turSnap from "@/data/cruces/turismo.json";
import vacSnap from "@/data/cruces/vaciado.json";
import { PROV_CCAA } from "@/lib/viz/sources.mjs";

/** Series del INE para los cruces v8: en vivo con revalidación diaria; si fallan, la instantánea del repositorio. */
export const V8_REVALIDATE = 86400;
const UA = { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)" };

type IneSerie = { COD: string; Data: { Fecha: string | number; Anyo: number; T3_Periodo?: string; Valor: number | null }[] };
async function serie(cod: string, nult: number): Promise<IneSerie> {
  if (!v8.isCod(cod)) throw new Error("código de serie no válido");
  const r = await fetch(v8.URL8.serie(cod, nult), { next: { revalidate: V8_REVALIDATE }, signal: AbortSignal.timeout(15000), headers: UA });
  if (!r.ok) throw new Error(`${r.status} INE`);
  return r.json();
}
async function tryLive<T>(name: string, f: () => Promise<T>): Promise<T | null> {
  try { return await f(); } catch (e) { console.warn(`[v8] ${name}: instantánea (${e instanceof Error ? e.message : e})`); return null; }
}

/* ---------- 1. Calendario del gasto ---------- */
type GastoSnap = { fetchedAt: string; cdmge: { start: string; cum: (number | null)[] }; icmEs: Record<string, number>; ccaa: Record<string, { n: string; cod: string; m: Record<string, number> }> };
const G = gastoSnap as unknown as GastoSnap;
export type Day = [string, number | null, boolean];
export const getGasto = cache(async (prov: string) => {
  const ca = PROV_CCAA[prov as keyof typeof PROV_CCAA] ?? "17"; const snapCa = G.ccaa[ca];
  const [cd, es, cm] = await Promise.all([
    tryLive("cdmge", async () => v8.parseCdmge(await serie(v8.CDMGE_COD, 5000))),
    tryLive("icm", async () => v8.parseMonthly(await serie(v8.ICM_ES_COD, 600)) as Record<string, number>),
    snapCa ? tryLive("icm-ccaa", async () => v8.parseMonthly(await serie(snapCa.cod, 600)) as Record<string, number>) : Promise.resolve(null),
  ]);
  const live = !!(cd && es && (cm || !snapCa));
  const days = v8.dailyIndex(cd ?? G.cdmge, es ?? G.icmEs) as Day[];
  return { days, ccaa: snapCa ? { code: ca, n: snapCa.n, m: cm ?? snapCa.m } : null, icmEs: es ?? G.icmEs, live, fetchedAt: live ? new Date().toISOString() : G.fetchedAt, snapAt: G.fetchedAt };
});

/** Días señalados (nombre corto) para etiquetar picos del calendario. */
export function fiesta(k: string): string | null {
  const [y, m, d] = k.split("-").map(Number);
  const md = `${m}-${d}`;
  const fixed: Record<string, string> = { "1-1": "Año Nuevo", "1-5": "Víspera de Reyes", "1-6": "Reyes", "1-7": "Rebajas", "7-1": "Rebajas de verano", "12-24": "Nochebuena", "12-25": "Navidad", "12-31": "Nochevieja", "12-23": "Antevíspera de Navidad", "12-30": "Víspera de Nochevieja", "12-8": "Inmaculada", "12-6": "Constitución", "8-15": "Asunción", "10-12": "Fiesta Nacional", "11-1": "Todos los Santos", "5-1": "Día del Trabajo" };
  if (fixed[md]) return fixed[md];
  if (m === 11) { const first = new Date(Date.UTC(y, 10, 1)).getUTCDay(); const bf = 1 + ((5 - first + 7) % 7) + 21; if (d === bf) return "Black Friday"; if (d === bf + 3) return "Cyber Monday"; }
  return null;
}

/* ---------- 2. Huella del turismo ---------- */
type TurSnap = { fetchedAt: string; periods: string[]; munis: Record<string, [string, (number | null)[], (number | null)[]]> };
const TS = turSnap as unknown as TurSnap;
export const turismoSnap = () => TS;
export const getTurismo = cache(async (code: string) => {
  const row = TS.munis[code]; if (!row) return null;
  const s = await tryLive("vt", async () => v8.parsePeriods(await serie(row[0], 60)) as Record<string, number>);
  const periods = s ? [...new Set([...TS.periods, ...Object.keys(s)])].sort() : TS.periods;
  const vt = periods.map((p) => (s ? s[p] ?? null : row[1][TS.periods.indexOf(p)] ?? null));
  const pct = periods.map((p) => { const i = TS.periods.indexOf(p); return i >= 0 ? row[2][i] : null; });
  return { periods, vt, pct, live: !!s, fetchedAt: s ? new Date().toISOString() : TS.fetchedAt };
});

/* ---------- 3. Termómetro del vaciado ---------- */
type VacSnap = { fetchedAt: string; years: number[]; dirYears: number[]; munis: Record<string, [string, string | null, (number | null)[] | null, (number | null)[] | null, (number | null)[] | null, (number | null)[] | null]> };
const VS = vacSnap as unknown as VacSnap;
export const vaciadoSnap = () => VS;
export const getVaciado = cache(async (code: string) => {
  const row = VS.munis[code]; if (!row) return null;
  const [p, d] = await Promise.all([
    tryLive("padron", async () => v8.parseYearly(await serie(row[0], 60))),
    row[1] ? tryLive("dirce", async () => v8.parseYearly(await serie(row[1]!, 40))) : Promise.resolve(null),
  ]);
  const years = p ? p.y : VS.years; const pop = p ? p.v : (row[2] ?? []);
  const dirYears = d ? [...new Set([...VS.dirYears, ...d.y])].sort((a, b) => a - b) : VS.dirYears;
  const at = (arr: (number | null)[] | null, y: number) => { const i = VS.dirYears.indexOf(y); return i >= 0 && arr ? arr[i] : null; };
  const tot = dirYears.map((y) => (d ? d.v[d.y.indexOf(y)] ?? null : at(row[3], y)));
  return { years, pop: pop as (number | null)[], dirYears, tot, com: dirYears.map((y) => at(row[4], y)), pq: dirYears.map((y) => at(row[5], y)), live: !!p, fetchedAt: p ? new Date().toISOString() : VS.fetchedAt };
});

/** Cruce nacional (instantánea): crecimiento de viviendas turísticas ago-2020 → ago-2024 frente al alquiler SERPAVI 2020 → 2024. */
export type TurPoint = { c: string; n: string; p: string; vt0: number; vt1: number; dv: number; dr: number; pct: number | null; rent: number };
let _cross: { pts: TurPoint[]; rho: number; from: string; to: string; ry0: string; ry1: string } | null = null;
export function turismoCross(radar: Record<string, [string, string, number | null, unknown, unknown, unknown, Record<string, number> | null]>) {
  if (_cross) return _cross;
  const P = TS.periods; const from = "2020-08"; const to = P.includes("2024-08") ? "2024-08" : P.at(-1)!;
  const i0 = P.indexOf(from), i1 = P.indexOf(to), ry0 = "2020", ry1 = to.slice(0, 4);
  const pts: TurPoint[] = [];
  for (const [c, [, vt, pc]] of Object.entries(TS.munis)) {
    const r = radar[c]; const h = r?.[6]; const a = vt[i0], b = vt[i1];
    if (!h || h[ry0] == null || h[ry1] == null || a == null || b == null || a < 10 || b < 10) continue;
    pts.push({ c, n: r[0], p: r[1], vt0: a, vt1: b, dv: (b / a - 1) * 100, dr: (h[ry1] / h[ry0] - 1) * 100, pct: pc[i1], rent: h[ry1] });
  }
  const big = pts.filter((x) => x.vt1 >= 50);
  const rank = (a: number[]) => { const s = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = new Array(a.length); s.forEach(([, i], k) => { r[i] = k; }); return r as number[]; };
  const corr = (x: number[], y: number[]) => { const mx = x.reduce((s, v) => s + v, 0) / x.length, my = y.reduce((s, v) => s + v, 0) / y.length; let n = 0, dx = 0, dy = 0; x.forEach((v, i) => { n += (v - mx) * (y[i] - my); dx += (v - mx) ** 2; dy += (y[i] - my) ** 2; }); return n / Math.sqrt(dx * dy); };
  const rho = corr(rank(big.map((x) => x.dv)), rank(big.map((x) => x.dr)));
  _cross = { pts, rho, from, to, ry0, ry1 };
  return _cross;
}
