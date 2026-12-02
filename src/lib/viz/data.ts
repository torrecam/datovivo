import "server-only";
import { INE_BASE, parseIneDate, tableUrl, type TableInfo } from "@/lib/ine";
// módulo JS compartido con scripts/build-viz-data.mjs
import * as src from "./sources.mjs";
import pyrSnap from "@/data/viz/piramide.json";
import provSnap from "@/data/viz/provincias.json";
import lifeSnap from "@/data/viz/vida.json";
import agesSnap from "@/data/viz/edades-provincias.json";
import tablesSnap from "@/data/viz/tablas.json";

/** Revalidación de los datos de las visualizaciones: 24 h (las tablas usadas son anuales/trimestrales/mensuales). */
export const VIZ_REVALIDATE = 86400;

export type PyramidData = {
  years: number[]; obsLast: number; spread85Until: number | null; obsTotalLast: number; projTotalAtObs: number | null;
  men: number[][]; women: number[][];
};
export type Indicator = { labels: string[]; values: Record<string, (number | null)[]> };
export type ProvincialData = {
  provinces: { code: string; name: string }[];
  pop: Indicator; edad: Indicator; enve: Indicator; esp: Indicator; paro: Indicator;
};
export type Percentiles = { p10: number; q1: number; med: number; q3: number; p90: number; mean: number };
export type LifeBase = {
  ex: { H: number[]; M: number[] }; sv: { H: number[]; M: number[] }; mortYear: number | null;
  salaries: Record<string, Percentiles>; salYear: number | null; ipc: Record<string, number>; ipcAlq: Record<string, number>;
};
export type ProvAges = { date: string | null; ages: Record<string, { H: number[]; M: number[] }> };
type WithMeta<T> = T & { fetchedAt: string; live: boolean };

async function fetchJson(path: string, opts: { timeoutMs?: number } = {}) {
  const res = await fetch(`${INE_BASE}/${path}`, {
    next: { revalidate: VIZ_REVALIDATE },
    signal: AbortSignal.timeout(opts.timeoutMs ?? 30000),
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`INE ${res.status} ${path}`);
  const j = await res.json();
  if (j && !Array.isArray(j) && typeof j === "object" && "status" in j) throw new Error(`INE: ${j.status}`);
  return j;
}

/** Datos en vivo del INE con caché; si el INE falla o tarda, instantánea incluida en el repositorio. */
async function liveOr<T>(name: string, loader: () => Promise<T>, snap: unknown): Promise<WithMeta<T>> {
  try {
    const data = await loader();
    return { ...(data as T), fetchedAt: new Date().toISOString(), live: true };
  } catch (e) {
    console.warn(`[viz] ${name}: se usa la instantánea (${e instanceof Error ? e.message : e})`);
    return { ...(snap as T & { fetchedAt: string }), live: false };
  }
}

export const getPyramid = () => liveOr<PyramidData>("piramide", () => src.loadPyramid(fetchJson) as Promise<PyramidData>, pyrSnap);
export const getProvincial = () => liveOr<ProvincialData>("provincias", () => src.loadProvincial(fetchJson) as Promise<ProvincialData>, provSnap);
export const getLifeBase = () => liveOr<LifeBase>("vida", () => src.loadLifeBase(fetchJson) as Promise<LifeBase>, lifeSnap);
/** Edades por provincia: dos consultas muy pesadas (≈1,5 MB y ~45 s cada una) que superan los límites de caché y de
 *  tiempo de generación, así que se sirve la instantánea anual (se renueva con `npm run viz:data` tras cada publicación de enero). */
export const getProvAges = async (): Promise<WithMeta<ProvAges>> => ({ ...(agesSnap as unknown as ProvAges & { fetchedAt: string }), live: false });
export const getProvAgesSnapshot = () => agesSnap as unknown as ProvAges & { fetchedAt: string };
export const PROV_CCAA: Record<string, string> = src.PROV_CCAA;

/** Ficha de cada tabla para la nota de fuente (nombre, fecha de última modificación en el INE, enlace). */
export async function getTableInfos(ids: number[]): Promise<TableInfo[]> {
  let dates: Record<string, { name: string; updated: string | null }> = (tablesSnap as { tables: Record<string, { name: string; updated: string | null }> }).tables;
  try { dates = { ...dates, ...(await src.loadTableDates(fetchJson)) }; } catch { /* instantánea */ }
  return ids.map((id) => ({ id, name: dates[id]?.name ?? `Tabla ${id}`, updated: parseIneDate(dates[id]?.updated), url: tableUrl(id) }));
}
export const T = src.TABLES as Record<string, number>;
