// v9: gráficas animadas (carrera, flujos, espiral, burbujas, huella). Módulo JS puro: servidor y scripts/build-v9.mjs.
// Lista blanca: solo rutas fijas de la API JSON del INE.
import { INE_API } from "./v8.mjs";

export const T9 = { mig: 69742 };
export const IPC_COD = "IPC290750"; // Nacional. Índice general. Variación anual (mensual desde 1962)
export const URL9 = {
  mig: `${INE_API}/DATOS_TABLA/69742?tv=18:451&nult=8&tip=AM`,
  ipc: `${INE_API}/DATOS_SERIE/${IPC_COD}?nult=1200&tip=A`,
};

/** Migraciones interprovinciales (EMCR): { years, prov: {código: nombre}, m: { año: { "orig-dest": n } } } solo entre provincias. */
export function parseMig(series) {
  if (!Array.isArray(series) || series.length < 2000) throw new Error("INE 69742: respuesta incompleta");
  const prov = {}; const m = {}; const years = new Set();
  for (const s of series) {
    const md = s.MetaData ?? [];
    if (!md.some((x) => x.T3_Variable === "Sexo" && x.Id === 451)) continue;
    const o = md.find((x) => x.T3_Variable === "Total Nacional" || x.T3_Variable === "Provincias" || x.T3_Variable === "Lugar de origen");
    const d = md.find((x) => x.T3_Variable === "Lugar de destino");
    if (!o || !d) continue;
    const oc = (o.Codigo ?? "").padStart(2, "0"), dc = (d.Codigo ?? "").padStart(2, "0");
    if (oc === "00" || dc === "00" || !/^\d{2}$/.test(oc) || !/^\d{2}$/.test(dc) || oc === dc) continue;
    prov[oc] = o.Nombre; prov[dc] = d.Nombre;
    for (const x of s.Data ?? []) { if (x.Valor == null) continue; years.add(x.Anyo); (m[x.Anyo] ??= {})[`${oc}-${dc}`] = Math.round(x.Valor); }
  }
  const Y = [...years].sort((a, b) => a - b);
  if (Object.keys(prov).length < 50 || !Y.length) throw new Error("INE 69742: matriz incompleta");
  return { years: Y, prov, m };
}
/** IPC anual mensual → [["YYYY-MM", tasa], …]. */
export function parseIpc(serie) {
  const d = (serie?.Data ?? []).filter((x) => x.Valor != null && /^M\d\d$/.test(x.T3_Periodo ?? "")).map((x) => [`${x.Anyo}-${x.T3_Periodo.slice(1)}`, x.Valor]).sort((a, b) => a[0].localeCompare(b[0]));
  if (d.length < 600) throw new Error("IPC: serie corta");
  return { s: d };
}
