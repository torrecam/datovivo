// v8: tres cruces nuevos (calendario del gasto, huella del turismo, termómetro del vaciado).
// Módulo JS puro: lo usan el servidor (series en vivo, revalidación diaria) y scripts/build-v8.mjs (instantáneas).
// Lista blanca: solo se piden rutas fijas de la API JSON del INE; los códigos de serie salen de la instantánea, nunca del usuario.

export const INE_API = "https://servicios.ine.es/wstempus/js/ES";
export const T = { cdmge: 37808, icmCcaa: 74015, vt: 39363, vtPct: 39366, padron: 29005, dirce: 4721 };
/** Serie diaria del INE (CDMGE): «Porcentaje diario de ventas acumuladas sobre ventas totales del mismo mes». */
export const CDMGE_COD = "ICM3301";
/** ICM nacional, cifra de negocio a precios corrientes, comercio al por menor sin estaciones de servicio, índice original. */
export const ICM_ES_COD = "ICM3380";
export const URL8 = {
  serie: (cod, nult) => `${INE_API}/DATOS_SERIE/${encodeURIComponent(cod)}?nult=${nult}&tip=A`,
  tabla: (id, q) => `${INE_API}/DATOS_TABLA/${id}?${q}`,
};
export const isCod = (c) => typeof c === "string" && /^[A-Z]{2,5}\d{1,7}$/.test(c);

/** Fecha local de Madrid (YYYY-MM-DD) de un dato del INE (Fecha en ms o ISO con desfase). */
export function ineDay(f) {
  if (typeof f === "string") return f.slice(0, 10);
  const d = new Date(f + 12 * 3600e3); // el INE fecha a medianoche de Madrid: +12 h cae siempre en el día correcto
  return d.toISOString().slice(0, 10);
}
const per = (x) => (x.T3_Periodo && /^M\d\d$/.test(x.T3_Periodo) ? `${x.Anyo}-${x.T3_Periodo.slice(1)}` : null);
export const dim = (n) => new Date(Date.UTC(+n.slice(0, 4), +n.slice(5, 7), 0)).getUTCDate();

/** CDMGE: acumulado diario → { start, cum:[...] } (todos los días seguidos). */
export function parseCdmge(serie) {
  const pts = (serie?.Data ?? []).filter((x) => x.Valor != null).map((x) => [ineDay(x.Fecha), x.Valor]).sort((a, b) => a[0].localeCompare(b[0]));
  if (pts.length < 300) throw new Error("CDMGE: serie corta");
  const start = pts[0][0]; const cum = []; let t = Date.parse(start + "T00:00:00Z");
  const m = new Map(pts);
  for (;;) { const k = new Date(t).toISOString().slice(0, 10); if (k > pts[pts.length - 1][0]) break; cum.push(m.has(k) ? m.get(k) : null); t += 864e5; }
  return { start, cum };
}
/** Serie mensual del INE → { "YYYY-MM": valor }. */
export function parseMonthly(serie) {
  const o = {}; for (const x of serie?.Data ?? []) { const k = per(x); if (k && x.Valor != null) o[k] = x.Valor; }
  if (Object.keys(o).length < 12) throw new Error("INE: serie mensual corta"); return o;
}
/** Serie anual del INE → [años], [valores]. */
export function parseYearly(serie) {
  const d = (serie?.Data ?? []).filter((x) => x.Valor != null).sort((a, b) => a.Anyo - b.Anyo);
  if (!d.length) throw new Error("INE: serie anual vacía");
  return { y: d.map((x) => x.Anyo), v: d.map((x) => Math.round(x.Valor)) };
}
/** Serie semestral de viviendas turísticas → { "YYYY-MM": valor }. */
export function parsePeriods(serie) {
  const o = {}; for (const x of serie?.Data ?? []) { const k = per(x); if (k && x.Valor != null) o[k] = x.Valor; }
  if (!Object.keys(o).length) throw new Error("INE VT: serie vacía"); return o;
}

/**
 * Calendario diario: cuota del día en su mes (diferencia del acumulado) × nivel del mes (ICM nacional) / días del mes.
 * Devuelve { "YYYY-MM-DD": índice } con media anual = 100 en cada año completo.
 */
export function dailyIndex({ start, cum }, icm) {
  // 1) cuota de cada día en su mes (diferencia del acumulado)
  const rows = []; let t = Date.parse(start + "T00:00:00Z"); let prev = 0, prevMonth = null;
  for (const c of cum) {
    const d = new Date(t); const k = d.toISOString().slice(0, 10); const mo = k.slice(0, 7);
    if (mo !== prevMonth) prev = 0;
    const share = c != null && prev != null ? Math.max(0, c - prev) : null;
    rows.push({ k, mo, wd: d.getUTCDay(), share, last: false });
    prev = c ?? null; prevMonth = mo; t += 864e5;
  }
  // 2) el último día de cada mes cierra el acumulado al 100 % e incluye ajustes del mes (salto de ~3×):
  //    se imputa con la cuota media de ese mismo día de la semana en el mes.
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]; if (rows[i + 1] && rows[i + 1].mo === r.mo) continue; if (r.share == null || !r.k.endsWith(String(dim(r.k)).padStart(2, "0"))) continue;
    const same = rows.filter((x) => x.mo === r.mo && x.wd === r.wd && x !== r && x.share != null);
    if (same.length) { r.share = same.reduce((s, x) => s + x.share, 0) / same.length; r.last = true; }
  }
  // 3) nivel del mes (ICM nacional, cifra de negocio) × cuota del día; media de cada año = 100
  const out = rows.map((r) => [r.k, r.share != null && icm[r.mo] != null ? (r.share / 100) * icm[r.mo] : null, r.last]);
  const byY = {}; for (const [k, v] of out) if (v != null) (byY[k.slice(0, 4)] ??= []).push(v);
  const mean = Object.fromEntries(Object.entries(byY).map(([y, a]) => [y, a.reduce((s, x) => s + x, 0) / a.length]));
  return out.map(([k, v, last]) => [k, v == null ? null : Math.round((v / mean[k.slice(0, 4)]) * 1000) / 10, last]);
}
