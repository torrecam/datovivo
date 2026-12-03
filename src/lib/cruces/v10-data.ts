import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import * as v10 from "./v10.mjs";
import empleoSnap from "@/data/cruces/empleo.json";
import relojSnap from "@/data/cruces/reloj.json";
import puntosSnap from "@/data/cruces/puntos.json";
import geo from "@/data/viz/mapa-provincias.json";
import { getRadar, getVivienda } from "./data";
import { vaciadoSnap } from "./v8-data";
import { provinciaNames } from "@/lib/catalog";
import { dotEnc } from "@/lib/dotcode";

/** Revalidación diaria; si el INE falla, instantánea del repositorio (npm run v10:data). */
export const V10_REVALIDATE = 86400;
const UA = { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)" };
type Meta = { fetchedAt: string; live: boolean };
const warn = (k: string, e: unknown) => console.warn(`[v10] ${k}: instantánea (${e instanceof Error ? e.message : e})`);
const getJson = async (url: string) => { const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30000), headers: UA }); if (!r.ok) throw new Error(`${r.status} INE`); return r.json(); };

export type Empleo = { q: string[]; s: Record<string, (number | null)[][]> };
// Las tablas completas superan los 2 MB de la caché de datos: se descargan sin caché y se guardan ya reducidas.
const empleoLive = unstable_cache(async () => ({ ...(v10.parseEpa(await getJson(v10.URL10.epa)) as Empleo), fetchedAt: new Date().toISOString() }), ["v10-epa-1"], { revalidate: V10_REVALIDATE });
export const getEmpleo = cache(async (): Promise<Empleo & Meta> => {
  try { return { ...(await empleoLive()), live: true }; } catch (e) { warn("empleo", e); return { ...(empleoSnap as unknown as Empleo & { fetchedAt: string }), live: false }; }
});

export type Reloj = { m: string[]; b: Record<string, (number | null)[]>; d: Record<string, (number | null)[]> };
const relojLive = unstable_cache(async () => {
  const [b, d] = await Promise.all([getJson(v10.URL10.emn), getJson(v10.URL10.edes)]);
  return { ...(v10.joinReloj(v10.parseMonthly(b), v10.parseMonthly(d)) as Reloj), fetchedAt: new Date().toISOString() };
}, ["v10-reloj-1"], { revalidate: V10_REVALIDATE });
export const getReloj = cache(async (): Promise<Reloj & Meta> => {
  try { return { ...(await relojLive()), live: true }; } catch (e) { warn("reloj", e); return { ...(relojSnap as unknown as Reloj & { fetchedAt: string }), live: false }; }
});

export const fixP = (n: string) => n.replace(/^(.*), (La|El|Los|Las|A|O)$/, "$2 $1").replace(/\/.*$/, "");
export const provName = (p: string) => (p === "00" ? "España" : fixP(provinciaNames[p] ?? p));

/** Mapa de puntos: padrón del último año y, para cada año, un carácter con la proporción frente a él (src/lib/dotcode.ts): 240.000 cifras en ~240 kB de texto. */
let _dots: ReturnType<typeof build> | null = null;
function build() {
  const V = vaciadoSnap(); const R = getRadar(); const P = (puntosSnap as unknown as { pts: Record<string, [number, number]> }).pts;
  const codes = Object.keys(V.munis).filter((c) => P[c] && V.munis[c][2]?.[0] != null && V.munis[c][2]?.at(-1) != null);
  const fill = (s: (number | null)[]) => { const o = [...s]; for (let i = 1; i < o.length; i++) if (o[i] == null) o[i] = o[i - 1]; return o as number[]; };
  const series = codes.map((c) => fill(V.munis[c][2]!));
  const last = series.map((s) => s.at(-1)!);
  const enc = V.years.map((_, k) => series.map((s, i) => dotEnc(s[k] / Math.max(1, last[i]))).join(""));
  const downBy = V.years.map((_, k) => series.filter((s) => s[k] < s[0]).length); const down = downBy.at(-1)!;
  const half = series.filter((s) => s.at(-1)! <= s[0] * 0.5).length;
  return { d: { w: geo.w, h: geo.h, can: geo.canarias, paths: geo.paths as Record<string, string>, years: V.years, codes, names: codes.map((c) => R.munis[c]?.[0] ?? c), x: codes.map((c) => Math.round(P[c][0])), y: codes.map((c) => Math.round(P[c][1])), last, enc, down: downBy }, down, half, total: codes.length, fetchedAt: V.fetchedAt };
}
export const dotMapData = () => (_dots ??= build());

/** Línea de vida: capítulos reales del municipio (padrón desde 1996, alquiler SERPAVI desde 2011, paro registrado de los últimos meses). */
export function lifeChapters(code: string) {
  const V = vaciadoSnap(); const R = getRadar(); const Vi = getVivienda(); const r = R.munis[code]; if (!r) return [];
  const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const out: { key: string; kicker: string; title: string; unit: string; labels: string[]; v: (number | null)[]; color: string; digits?: number; note: string }[] = [];
  const pop = V.munis[code]?.[2];
  if (pop && pop.filter((x) => x != null).length > 5) {
    const vals = pop.filter((x): x is number => x != null); const mx = Math.max(...vals); const ym = V.years[pop.indexOf(mx)]; const ch = (vals.at(-1)! / vals[0] - 1) * 100;
    out.push({ key: "pop", kicker: "Población", title: ch >= 0 ? "Cada vez más vecinos" : "Cada vez menos vecinos", unit: "hab.", labels: V.years.map(String), v: pop, color: "#f43f5e",
      note: ym === V.years.at(-1) ? `Hoy tiene más habitantes que nunca desde ${V.years[0]}.` : `Su máximo fue en ${ym}, con ${new Intl.NumberFormat("es-ES").format(mx)} habitantes.` });
  }
  const h = r[6]; if (h) { const years: number[] = []; for (let y = 2011; y <= Vi.rentYear; y++) years.push(y); const v = years.map((y) => h[y] ?? null);
    if (v.filter((x) => x != null).length >= 4) { const ok = v.filter((x): x is number => x != null); const mn = Math.min(...ok); out.push({ key: "alq", kicker: "Vivienda", title: "Lo que cuesta alquilar", unit: "€/mes", labels: years.map(String), v, color: "#6366f1", note: `Alquiler mediano de una vivienda; el más bajo fue de ${Math.round(mn)} € en ${years[v.indexOf(mn)]}.` }); } }
  const paro = r[3]; if (paro && paro.filter((x) => x != null && x >= 0).length >= 6) {
    const v = paro.map((x) => (x != null && x >= 0 ? x : null)); out.push({ key: "paro", kicker: "Trabajo", title: "Parados registrados", unit: "personas", labels: R.months.map((m) => `${MES[+m.slice(5) - 1]} ${m.slice(2, 4)}`), v, color: "#3b82f6", note: "Demandantes de empleo inscritos en el SEPE el último día de cada mes." });
  }
  const dir = V.munis[code]?.[3]; if (dir && dir.filter((x) => x != null).length >= 4) out.push({ key: "emp", kicker: "Empresas", title: "Empresas con sede aquí", unit: "empresas", labels: V.dirYears.map(String), v: dir, color: "#14b8a6", note: "Empresas activas según el Directorio Central de Empresas (DIRCE) del INE." });
  return out;
}
