import "server-only";
import { unstable_cache } from "next/cache";
import { CARB_URL, normMuni, parseCarburantes } from "./carburantes.mjs";
import carbSnap from "@/data/cruces/carburantes.json";
import { getRadar } from "./data";

/** Revalidación de los precios de carburantes: 30 minutos (MITECO actualiza varias veces al día). */
export const FUEL_REVALIDATE = 1800;
export type Fuel = "g" | "s";
/** [provincia, municipio normalizado (variantes separadas por |), rótulo, dirección, gasóleo A, gasolina 95] */
export type Station = [string, string, string, string, number | null, number | null];
type Carb = { fecha: string; st: Station[]; fetchedAt: string; live: boolean };

const load = unstable_cache(async (): Promise<Carb> => {
  // URL fija de la lista blanca (sin parámetros del usuario). La respuesta pesa ~12 MB: se compacta antes de cachearla.
  const r = await fetch(CARB_URL, { next: { revalidate: FUEL_REVALIDATE }, signal: AbortSignal.timeout(25000), headers: { "User-Agent": "Powstats/1.0 (proyecto sin fines comerciales)", Accept: "application/json" } });
  if (!r.ok) throw new Error(`${r.status} MITECO`);
  return { ...(parseCarburantes(await r.json()) as { fecha: string; st: Station[] }), fetchedAt: new Date().toISOString(), live: true };
}, ["carburantes-v1"], { revalidate: FUEL_REVALIDATE });

export async function getCarburantes(): Promise<Carb> {
  try { return await load(); }
  catch (e) { console.warn(`[cruces] carburantes: instantánea (${e instanceof Error ? e.message : e})`); return { ...(carbSnap as unknown as Omit<Carb, "live">), live: false }; }
}

const median = (a: number[]) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const round3 = (v: number | null) => (v == null ? null : Math.round(v * 1000) / 1000);
export type FuelStat = { med: number | null; min: number | null; max: number | null; n: number };
const stat = (a: number[]): FuelStat => ({ med: round3(median(a)), min: a.length ? Math.min(...a) : null, max: a.length ? Math.max(...a) : null, n: a.length });
export const BIN0 = 1.2, BIN = 0.02, NBIN = 50; // histograma de 1,20 a 2,20 €/l
const binOf = (v: number) => Math.max(0, Math.min(NBIN - 1, Math.floor((v - BIN0) / BIN)));

/** Resumen nacional y provincial (medianas, extremos e histograma) para el mapa y la distribución. */
export function summarize(c: Carb) {
  const by: Record<string, { g: number[]; s: number[] }> = {}; const es = { g: [] as number[], s: [] as number[] };
  const hist = { g: Array(NBIN).fill(0) as number[], s: Array(NBIN).fill(0) as number[] };
  const ph: Record<string, { g: number[]; s: number[] }> = {};
  for (const [p, , , , g, s] of c.st) {
    const b = (by[p] ??= { g: [], s: [] }); const h = (ph[p] ??= { g: Array(NBIN).fill(0), s: Array(NBIN).fill(0) });
    if (g != null) { b.g.push(g); es.g.push(g); hist.g[binOf(g)]++; h.g[binOf(g)]++; }
    if (s != null) { b.s.push(s); es.s.push(s); hist.s[binOf(s)]++; h.s[binOf(s)]++; }
  }
  return {
    fecha: c.fecha, fetchedAt: c.fetchedAt, live: c.live, n: c.st.length,
    es: { g: stat(es.g), s: stat(es.s) },
    prov: Object.fromEntries(Object.entries(by).map(([p, x]) => [p, { g: stat(x.g), s: stat(x.s) }])) as Record<string, { g: FuelStat; s: FuelStat }>,
    hist, provHist: ph,
  };
}
export type FuelSummary = ReturnType<typeof summarize>;

/** Gasolineras de un municipio del padrón (cruce por provincia y nombre normalizado, con variantes bilingües). */
export function stationsOf(c: Carb, code: string) {
  const r = getRadar().munis[code]; if (!r) return [];
  const keys = new Set(r[0].split("/").map((x) => normMuni(x)));
  return c.st.filter((s) => s[0] === r[1] && s[1].split("|").some((k) => keys.has(k)));
}
/** Lista para la vista: las más baratas del municipio (o de la provincia si el municipio no tiene gasolineras). */
export function cheapest(c: Carb, code: string, fuel: Fuel, limit = 8) {
  const i = fuel === "g" ? 4 : 5; const r = getRadar().munis[code];
  let scope: "muni" | "prov" = "muni"; let list = stationsOf(c, code).filter((s) => s[i] != null);
  if (!list.length && r) { scope = "prov"; list = c.st.filter((s) => s[0] === r[1] && s[i] != null); }
  list.sort((a, b) => (a[i] as number) - (b[i] as number));
  const all = list.map((s) => s[i] as number);
  return { scope, n: list.length, med: round3(median(all)), max: all.length ? all[all.length - 1] : null, items: list.slice(0, limit).map((s) => ({ r: s[2], d: s[3], v: s[i] as number })) };
}
