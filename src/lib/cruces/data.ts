import "server-only";
import * as src from "./sources.mjs";
import eurSnap from "@/data/cruces/euribor.json";
import tasSnap from "@/data/cruces/tasado.json";
import euSnap from "@/data/cruces/europa.json";
import vivSnap from "@/data/cruces/vivienda.json";
import radarSnap from "@/data/cruces/radar.json";

/** Revalidación de los orígenes ligeros (Euríbor, valor tasado, Eurostat): 24 h. */
export const CRUCES_REVALIDATE = 86400;
type Meta = { fetchedAt: string; live: boolean };

export type Euribor = { m: Record<string, number> };
export type Tasado = { prov: Record<string, { n: string; q: Record<string, number> }> };
export type Region = { c: string; n: string; v: Record<string, number> };
export type Europa = { regions: Region[]; eu: Record<string, number>; years: Record<string, string> };
/** [código INE, nombre, provincia, alquiler mediano €/mes, P25, P75, m² mediana, nº viviendas, renta neta hogar, renta neta persona, población] */
export type MuniRow = [string, string, string, number, number | null, number | null, number | null, number | null, number, number | null, number | null];
export type Vivienda = { rentYear: number; rentaYear: number | null; munis: MuniRow[]; prov: Record<string, { n: string; rent: Record<string, number>; m2: Record<string, number> }> };
/** [nombre, provincia, población, paro por mes, desglose sexo-edad, desglose sector, alquiler mediano por año] */
export type RadarRow = [string, string, number | null, (number | null)[], number[] | null, number[] | null, Record<string, number> | null];
export type Radar = { months: string[]; pobYear: number | null; munis: Record<string, RadarRow>; prov: Record<string, { n: string; pop: number; paro: number[] }>; es: { pop: number; paro: number[] } };

const UA = { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)" };
// Solo URL fijas de la lista blanca de sources.mjs: ningún dato del usuario forma parte de la petición.
async function getText(url: string, timeoutMs = 20000) {
  const r = await fetch(url, { next: { revalidate: CRUCES_REVALIDATE }, signal: AbortSignal.timeout(timeoutMs), headers: UA });
  if (!r.ok) throw new Error(`${r.status} ${new URL(url).host}`);
  return r.text();
}
const getJson = async (url: string) => JSON.parse(await getText(url));

async function liveOr<T>(name: string, loader: () => Promise<T>, snap: unknown): Promise<T & Meta> {
  try { return { ...(await loader()), fetchedAt: new Date().toISOString(), live: true }; }
  catch (e) { console.warn(`[cruces] ${name}: instantánea (${e instanceof Error ? e.message : e})`); return { ...(snap as T & { fetchedAt: string }), live: false }; }
}

export const getEuribor = () => liveOr<Euribor>("euribor", async () => src.parseEuribor(await getJson(src.URLS.euribor)) as Euribor, eurSnap);
export const getTasado = () => liveOr<Tasado>("tasado", async () => ({ prov: src.parseTasado(await getText(src.URLS.tasado)) as Tasado["prov"] }), tasSnap);
export const getEuropa = () => liveOr<Europa>("europa", async () => (await src.loadEurostat(getJson)) as Europa, euSnap);
/** SERPAVI (37 MB) + ADRH (52 tablas) y SEPE + padrón: demasiado pesados para consultarlos en cada revalidación;
 *  se sirven desde la instantánea del repositorio, que regenera `npm run cruces:data`. */
export const getVivienda = (): Vivienda & Meta => ({ ...(vivSnap as unknown as Vivienda & { fetchedAt: string }), live: false });
export const getRadar = (): Radar & Meta => ({ ...(radarSnap as unknown as Radar & { fetchedAt: string }), live: false });

export const SOURCES = src.SOURCES as Record<string, { short: string; org: string; name: string; url: string; license: string; licenseUrl: string }>;

/** Último dato de una serie {clave ordenable: valor}. */
export function lastOf(o: Record<string, number>) { const k = Object.keys(o).sort().pop()!; return { k, v: o[k] }; }
/** Valor tasado más reciente por provincia: { "26": { v, q: "2T 2026" } }. */
export function latestTasado(t: Tasado) {
  return Object.fromEntries(Object.entries(t.prov).map(([p, x]) => {
    const k = Object.keys(x.q).sort((a, b) => { const [ya, qa] = a.split("-").map(Number); const [yb, qb] = b.split("-").map(Number); return ya - yb || qa - qb; }).pop()!;
    const [y, q] = k.split("-"); return [p, { v: x.q[k], q: `${q}T ${y}` }];
  }));
}
/** Valida un código INE de municipio contra la lista blanca de la instantánea. */
export function validMuni(code: unknown, list: Record<string, unknown>): string | null {
  return typeof code === "string" && /^\d{5}$/.test(code) && Object.prototype.hasOwnProperty.call(list, code) ? code : null;
}
