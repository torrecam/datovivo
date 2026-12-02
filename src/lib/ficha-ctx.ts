import "server-only";
import { cache } from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getEuribor, getEuropa, getRadar, getTasado, getVivienda, lastOf, latestTasado, validMuni } from "@/lib/cruces/data";
import { cheapest, getCarburantes, summarize } from "@/lib/cruces/fuel";
import { getCalor } from "@/lib/cruces/calor";
import { gemelos, PROV_NUTS2, viviendaOf } from "@/lib/cruces/ficha";
import { provinciaNames } from "@/lib/catalog";
import { cuota, SUPUESTOS_BASE } from "@/lib/cruces/mortgage";
import { slugify } from "@/lib/place";
import { BLOCKS, VISTAS } from "@/lib/site";

/** Contexto compartido por las pantallas de la ficha (v7: una ruta por bloque y por pestaña). */
export const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
export const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
export const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
export const n3 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 3, maximumFractionDigits: 3, useGrouping: "always" });
export const cnt = (v: number | null | undefined) => (v == null ? "—" : v < 0 ? "<5" : n0.format(v));
export const ok = (v: number | null | undefined): v is number => v != null && v >= 0;

export type SlugParams = Promise<{ slug: string }>;

export function parseSlug(slug: string) {
  const code = validMuni(/^(\d{5})(?:-|$)/.exec(slug)?.[1], getRadar().munis);
  return code ? { code, name: getRadar().munis[code][0] } : null;
}

/** Valida el municipio y corrige el nombre (308) conservando la pantalla. «/municipio/26089/…» (solo código) se sirve tal cual. */
export function resolve(slug: string, sub = "") {
  const p = parseSlug(slug); if (!p) notFound();
  const canon = `${p.code}-${slugify(p.name)}`;
  if (slug !== canon && slug !== p.code) permanentRedirect(`/municipio/${canon}${sub ? `/${sub}` : ""}`);
  return { ...p, base: `/municipio/${canon}`, canon };
}

/** Título, descripción y canónica de cada pantalla. */
export function fichaMeta(slug: string, block: string, tab?: string): Metadata {
  const p = parseSlug(slug); if (!p) return { title: "Municipio no encontrado" };
  const prov = provinciaNames[p.code.slice(0, 2)] ?? "";
  const base = `/municipio/${p.code}-${slugify(p.name)}`;
  if (block === "resumen") return {
    title: `${p.name} en datos: vivienda, precios, trabajo, población y clima`,
    description: `Ficha de ${p.name} (${prov}) con datos oficiales: alquiler e hipoteca frente a la renta, paro registrado, gasolina de hoy, días de calor, población mayor y su municipio gemelo.`,
    alternates: { canonical: base },
    openGraph: { title: `${p.name} en datos · DatoVivo`, description: `Vivienda, precios, trabajo, población y clima de ${p.name}, en una ficha.` },
  };
  const b = BLOCKS.find((x) => x.id === block)!; const t = tab ? VISTAS.find((x) => x.v === tab) : null;
  return {
    title: t ? `${p.name}: ${t.label.toLowerCase()} · ${b.title}` : `${p.name}: ${b.title.toLowerCase()}`,
    description: `${t ? t.label : b.title} en ${p.name} (${prov}) con datos oficiales.`,
    alternates: { canonical: `${base}/${block}${t ? `/${t.v}` : ""}` },
  };
}

/** Todos los cálculos de la ficha (cacheados por petición: el layout y la pantalla comparten resultado). */
export const loadFicha = cache(async (code: string) => {
  const [eur, tas, eu, carb] = await Promise.all([getEuribor(), getTasado(), getEuropa(), getCarburantes()]);
  const R = getRadar(), V = getVivienda(), K = getCalor(), F = summarize(carb);
  const name = R.munis[code][0];
  const [, prov, pop, paro, bd, sec, hist] = R.munis[code];
  const provName = provinciaNames[prov] ?? prov; const P = R.prov[prov];
  const L = R.months.length - 1; const last = paro[L], prevY = paro[L - 12];
  const per100 = ok(last) && pop ? (last / pop) * 100 : null; const esPer100 = (R.es.paro[L] / R.es.pop) * 100; const provPer100 = P ? (P.paro[L] / P.pop) * 100 : null;
  const viv = viviendaOf(code); const inc = viv ? viv[8] / 12 : null;
  const e = lastOf(eur.m); const t = latestTasado(tas)[prov];
  const price = viv && t && viv[6] ? t.v * viv[6] : null;
  const q = price ? cuota(price * (1 - SUPUESTOS_BASE.entrada / 100), e.v + SUPUESTOS_BASE.diferencial, SUPUESTOS_BASE.plazo) : null;
  const esRent = (() => { const a = V.munis.map((x) => x[3]).sort((x, y) => x - y); return a[a.length >> 1]; })();
  const esRenta = (() => { const a = V.munis.map((x) => x[8]).sort((x, y) => x - y); return a[a.length >> 1]; })();
  const fuel = cheapest(carb, code, "g", 5); const fuelS = cheapest(carb, code, "s", 1);
  const k = K.prov[prov];
  const reg = eu.regions.find((r) => r.c === PROV_NUTS2[prov]);
  const twins = gemelos(code).map((g) => ({ ...g, r: R.munis[g.code], v: viviendaOf(g.code) }));
  const histYears = hist ? Object.keys(hist).sort() : [];
  const yoy = ok(last) && ok(prevY) && prevY > 0 ? (last / prevY - 1) * 100 : null;
  return { code, name, eur, tas, eu, carb, R, V, K, F, prov, pop, paro, bd, sec, hist, provName, P, L, last, per100, esPer100, provPer100, viv, inc, e, t, price, q, esRent, esRenta, fuel, fuelS, k, reg, twins, histYears, yoy };
});
export type Ficha = Awaited<ReturnType<typeof loadFicha>>;

const byId = Object.fromEntries(BLOCKS.map((b) => [b.id, b.color]));
/** Color de cada bloque (puntos y acentos de las tarjetas). */
export const COL = { sitio: "#14b8a6", casa: byId.vivienda, bolsillo: byId.precios, trabajo: byId.trabajo, gente: byId.poblacion, clima: byId.clima, comparar: byId.comparar };
