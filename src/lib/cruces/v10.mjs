// v10: más gráficas animadas (puntos, empleo por sectores, reloj demográfico). Módulo JS puro: servidor y scripts/build-v10.mjs.
// Lista blanca: solo rutas fijas de la API JSON del INE y una consulta fija a Wikidata (coordenadas, CC0).
import { INE_API } from "./v8.mjs";

export const T10 = { epa: 65354, emn: 46682, edes: 62278 };
export const URL10 = {
  epa: `${INE_API}/DATOS_TABLA/65354?nult=80&tip=AM`, // EPA: ocupados por sector económico y provincia (miles), trimestral desde 2008
  emn: `${INE_API}/DATOS_TABLA/46682?nult=150&tip=AM`, // Estimación Mensual de Nacimientos, desde 2016
  edes: `${INE_API}/DATOS_TABLA/62278?nult=150&tip=AM`, // EDeS: defunciones mensuales, desde 2009
};
export const WIKIDATA_SPARQL = "https://query.wikidata.org/sparql";
export const WIKIDATA_Q = "SELECT ?ine ?coord WHERE { ?m wdt:P772 ?ine; wdt:P625 ?coord. FILTER(STRLEN(?ine)=5) }";
export const SECTORES = ["Agricultura", "Industria", "Construcción", "Servicios"];

const terr = (md) => {
  const t = md.find((x) => x.T3_Variable === "Total Nacional" || x.T3_Variable === "Provincias");
  if (!t || !t.Codigo) return null; const c = String(t.Codigo).padStart(2, "0");
  return /^\d{2}$/.test(c) ? c : null;
};

/** EPA 65354 → { q: ["2008T1"…], s: { "00"|prov: [[agr, ind, con, ser] por trimestre] } } (miles de ocupados). */
export function parseEpa(series) {
  if (!Array.isArray(series) || series.length < 200) throw new Error("INE 65354: respuesta incompleta");
  const qs = new Set(); const raw = {};
  for (const s of series) {
    const md = s.MetaData ?? []; const c = terr(md); if (!c) continue;
    const sec = md.find((x) => /^SECTORES/i.test(x.T3_Variable ?? "")); const k = SECTORES.indexOf(sec?.Nombre ?? "");
    if (k < 0 || !/Valor absoluto/.test(s.Nombre)) continue;
    for (const x of s.Data ?? []) { if (x.Valor == null || !/^T[1-4]$/.test(x.T3_Periodo ?? "")) continue; const q = `${x.Anyo}${x.T3_Periodo}`; qs.add(q); ((raw[c] ??= {})[q] ??= [null, null, null, null])[k] = x.Valor; }
  }
  const q = [...qs].sort();
  const s = Object.fromEntries(Object.entries(raw).map(([c, m]) => [c, q.map((k) => (m[k] ?? [null, null, null, null]).map((v) => (v == null ? null : Math.round(v * 10) / 10)))]));
  if (Object.keys(s).length < 50 || q.length < 40) throw new Error("INE 65354: serie corta");
  return { q, s };
}

/** EMN 46682 / EDeS 62278 (dato base mensual) → { m: ["YYYY-MM"…], v: { "00"|prov: [n…] } }. */
export function parseMonthly(series, min = 50) {
  if (!Array.isArray(series) || series.length < 50) throw new Error("INE mensual: respuesta incompleta");
  const ms = new Set(); const raw = {};
  for (const s of series) {
    if (!/Dato base/.test(s.Nombre ?? "")) continue;
    if (!/Total\. Todas las edades/.test(s.Nombre ?? "")) continue;
    const c = terr(s.MetaData ?? []); if (!c) continue;
    for (const x of s.Data ?? []) { if (x.Valor == null || !/^M\d\d$/.test(x.T3_Periodo ?? "")) continue; const k = `${x.Anyo}-${x.T3_Periodo.slice(1)}`; ms.add(k); (raw[c] ??= {})[k] = Math.round(x.Valor); }
  }
  const m = [...ms].sort();
  const v = Object.fromEntries(Object.entries(raw).map(([c, r]) => [c, m.map((k) => r[k] ?? null)]));
  if (Object.keys(v).length < 50 || m.length < min) throw new Error("INE mensual: serie corta");
  return { m, v };
}

/** Reloj: nacimientos y defunciones en los meses comunes a ambas estadísticas. */
export function joinReloj(b, d) {
  const m = b.m.filter((k) => d.m.includes(k));
  const pick = (S, c) => m.map((k) => S.v[c]?.[S.m.indexOf(k)] ?? null);
  const codes = Object.keys(b.v).filter((c) => d.v[c]);
  return { m, b: Object.fromEntries(codes.map((c) => [c, pick(b, c)])), d: Object.fromEntries(codes.map((c) => [c, pick(d, c)])) };
}

/** Proyección de build-map.mjs (IGN): devuelve [x, y] en el lienzo de mapa-provincias.json; Canarias desplazada al recuadro. */
export function makeProjector({ minx, miny, sc }) {
  const K = Math.cos((40 * Math.PI) / 180);
  return (lon, lat, code) => { const can = code.startsWith("35") || code.startsWith("38"); const [dx, dy] = can ? [9.0, 7.9] : [0, 0]; return [Math.round(((lon + dx) * K - minx) * sc * 10) / 10, Math.round((-(lat + dy) - miny) * sc * 10) / 10]; };
}
/** CSV de Wikidata (ine,coord "Point(lon lat)") → { código: [lon, lat] } (primer valor de cada código). */
export function parseWikidataCsv(csv) {
  const out = {};
  for (const line of csv.split(/\r?\n/).slice(1)) {
    const m = line.match(/^(\d{5}),Point\((-?[\d.]+) (-?[\d.]+)\)/); if (!m || out[m[1]]) continue;
    const lon = +m[2], lat = +m[3]; if (lon < -19 || lon > 5 || lat < 27 || lat > 44.5) continue; out[m[1]] = [lon, lat];
  }
  if (Object.keys(out).length < 7500) throw new Error("Wikidata: pocas coordenadas");
  return out;
}
