import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import * as v9 from "./v9.mjs";
import migSnap from "@/data/cruces/migraciones.json";
import ipcSnap from "@/data/cruces/ipc.json";
import { getRadar, getVivienda } from "./data";
import { turismoSnap, vaciadoSnap } from "./v8-data";
import { provinciaNames } from "@/lib/catalog";

/** Revalidación diaria; si el INE falla, instantánea del repositorio (npm run v9:data). */
export const V9_REVALIDATE = 86400;
const UA = { "User-Agent": "Powstats/1.0 (proyecto sin fines comerciales)" };
type Meta = { fetchedAt: string; live: boolean };

export type Mig = { years: number[]; prov: Record<string, string>; m: Record<string, Record<string, number>> };
// La tabla 69742 pesa ~3 MB (más que el límite de 2 MB de la caché de datos): se descarga sin caché y se guarda ya reducida (≈150 kB).
const migLive = unstable_cache(async () => {
  const r = await fetch(v9.URL9.mig, { cache: "no-store", signal: AbortSignal.timeout(30000), headers: UA });
  if (!r.ok) throw new Error(`${r.status} INE`);
  return { ...(v9.parseMig(await r.json()) as Mig), fetchedAt: new Date().toISOString() };
}, ["v9-mig-1"], { revalidate: V9_REVALIDATE });
export const getMig = cache(async (): Promise<Mig & Meta> => {
  try { return { ...(await migLive()), live: true }; }
  catch (e) { console.warn(`[v9] migraciones: instantánea (${e instanceof Error ? e.message : e})`); return { ...(migSnap as unknown as Mig & { fetchedAt: string }), live: false }; }
});
const fixP = (n: string) => n.replace(/^(.*), (La|El|Los|Las|A|O)$/, "$2 $1").replace(/\/.*$/, "");
/** Flujos de una provincia en cada año: entradas y salidas por provincia, saldo y ranking nacional de saldos. */
export function migOf(M: Mig, p: string) {
  const years = M.years.map((y) => {
    const m = M.m[y] ?? {}; const inn: [string, number][] = [], out: [string, number][] = []; const net: Record<string, number> = {};
    for (const [k, v] of Object.entries(m)) { const [o, d] = k.split("-"); net[d] = (net[d] ?? 0) + v; net[o] = (net[o] ?? 0) - v; if (d === p) inn.push([o, v]); if (o === p) out.push([d, v]); }
    inn.sort((a, b) => b[1] - a[1]); out.sort((a, b) => b[1] - a[1]);
    return { y, inn, out, tin: inn.reduce((s, x) => s + x[1], 0), tout: out.reduce((s, x) => s + x[1], 0), net };
  });
  return { years, names: Object.fromEntries(Object.entries(M.prov).map(([c, n]) => [c, fixP(n)])) };
}

export type Ipc = { s: [string, number][] };
export const getIpc = cache(async (): Promise<Ipc & Meta> => {
  try {
    const r = await fetch(v9.URL9.ipc, { next: { revalidate: V9_REVALIDATE }, signal: AbortSignal.timeout(15000), headers: UA });
    if (!r.ok) throw new Error(`${r.status} INE`);
    return { ...(v9.parseIpc(await r.json()) as Ipc), fetchedAt: new Date().toISOString(), live: true };
  } catch (e) { console.warn(`[v9] ipc: instantánea (${e instanceof Error ? e.message : e})`); return { ...(ipcSnap as unknown as Ipc & { fetchedAt: string }), live: false }; }
});

/** Carrera: población por provincia (suma de sus municipios) o por municipio de una provincia, 1996–último padrón. */
export function raceData(prov: string) {
  const V = vaciadoSnap(); const R = getRadar();
  if (!prov) {
    const acc: Record<string, number[]> = {};
    for (const [c, r] of Object.entries(V.munis)) { const p = r[2]; if (!p) continue; const a = (acc[c.slice(0, 2)] ??= V.years.map(() => 0)); p.forEach((v, i) => { a[i] += v ?? 0; }); }
    return { years: V.years, items: Object.entries(acc).map(([c, v]) => ({ id: c, n: fixP(provinciaNames[c] ?? c), v })), fetchedAt: V.fetchedAt };
  }
  const items = Object.entries(V.munis).filter(([c, r]) => c.startsWith(prov) && r[2]?.every((x) => x != null))
    .map(([c, r]) => ({ id: c, n: R.munis[c]?.[0] ?? c, v: r[2] as number[] })).sort((a, b) => b.v.at(-1)! - a.v.at(-1)!).slice(0, 40);
  return { years: V.years, items, fetchedAt: V.fetchedAt };
}

/** Burbujas: municipios con alquiler SERPAVI cada año (2011–) y su padrón ese año. */
export function bubbleData(prov: string) {
  const V = vaciadoSnap(); const R = getRadar(); const Vi = getVivienda();
  const years: number[] = []; for (let y = 2011; y <= Vi.rentYear; y++) years.push(y);
  const pts = Object.entries(R.munis).filter(([c, r]) => (prov ? c.startsWith(prov) : (r[2] ?? 0) >= 40000) && r[6] && V.munis[c]?.[2])
    .map(([c, r]) => { const h = r[6]!; const pop = V.munis[c][2]!; return { c, n: r[0], p: r[1], rent: years.map((y) => h[y] ?? null), pop: years.map((y) => pop[V.years.indexOf(y)] ?? null) }; })
    .filter((x) => x.rent.filter((v) => v != null).length >= 6);
  return { years, pts: pts.slice(0, 160) };
}

/** Huella: percentil (0–100) del municipio frente a todos los de España en siete indicadores. */
export const HUELLA_AXES = [
  { k: "renta", l: "Renta por hogar" }, { k: "alq", l: "Alquiler" }, { k: "esf", l: "Esfuerzo del alquiler" }, { k: "paro", l: "Paro" },
  { k: "vt", l: "Pisos turísticos" }, { k: "crec", l: "Crecimiento desde 1996" }, { k: "emp", l: "Empresas por habitante" },
] as const;
type Vals = Record<string, number | null>;
let _pct: { vals: Record<string, Vals>; pct: Record<string, Vals>; med: Vals } | null = null;
export function huella() {
  if (_pct) return _pct;
  const R = getRadar(), Vi = getVivienda(), V = vaciadoSnap(), T = turismoSnap(); const L = R.months.length - 1; const tL = T.periods.length - 1;
  const viv = new Map(Vi.munis.map((m) => [m[0], m]));
  const vals: Record<string, Vals> = {};
  for (const [c, r] of Object.entries(R.munis)) {
    const pop = r[2]; const v = viv.get(c); const pz = V.munis[c]?.[2]; const d = V.munis[c]?.[3];
    const paro = r[3][L];
    vals[c] = {
      renta: v?.[8] ?? null, alq: v?.[3] ?? null, esf: v ? v[3] / (v[8] / 12) : null,
      paro: pop && paro != null && paro >= 0 ? (paro / pop) * 100 : null, vt: T.munis[c]?.[2][tL] ?? null,
      crec: pz && pz[0] && pz.at(-1) ? (pz.at(-1)! / pz[0]! - 1) * 100 : null, emp: d && d.at(-1) != null && pz?.at(-1) ? (d.at(-1)! / pz.at(-1)!) * 1000 : null,
    };
  }
  const pct: Record<string, Vals> = Object.fromEntries(Object.keys(vals).map((c) => [c, {} as Vals])); const med: Vals = {};
  for (const { k } of HUELLA_AXES) {
    const arr = Object.entries(vals).filter(([, v]) => v[k] != null).sort((a, b) => a[1][k]! - b[1][k]!);
    arr.forEach(([c], i) => { pct[c][k] = Math.round((i / Math.max(1, arr.length - 1)) * 100); });
    med[k] = arr.length ? arr[arr.length >> 1][1][k] : null;
  }
  _pct = { vals, pct, med };
  return _pct;
}
