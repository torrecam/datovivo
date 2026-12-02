// Precios de carburantes en estaciones de servicio (Ministerio para la Transición Ecológica y el Reto Demográfico).
// Módulo JS puro: lo usan el servidor (en vivo, revalidación 30 min) y scripts/build-carburantes.mjs (instantánea de respaldo).
// Lista blanca: una única URL fija; ningún dato del usuario forma parte de la petición (sin SSRF).
export const CARB_URL = "https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/EstacionesTerrestres/";
export const FUELS = { g: "Precio Gasoleo A", s: "Precio Gasolina 95 E5" };

export const normMuni = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/^(.*), (la|el|los|las|o|a|os|as|es|sa|ses|els|les|l')$/, "$2 $1").replace(/^(.*) \((la|el|los|las|o|a|os|as|es|sa|ses|els|les|l')\)$/, "$2 $1")
  .replace(/[^a-z0-9]/g, "").replace(/^(palmademallorca|mahon|donostiasansebastian)$/, (m) => ALIAS[m]);
// Nombres con los que MITECO rotula algunos municipios y su forma en el padrón del INE
const ALIAS = { palmademallorca: "palma", mahon: "mao", donostiasansebastian: "donostia" };
const num = (s) => { const v = Number(String(s ?? "").replace(",", ".")); return s && Number.isFinite(v) && v > 0.3 && v < 5 ? v : null; };
const title = (s) => String(s).toLowerCase().replace(/(^|[\s/.(-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).slice(0, 60);

/** Respuesta de MITECO → { fecha, st: [prov, muniNorm, rótulo, dirección, gasóleo A, gasolina 95] }. */
export function parseCarburantes(json) {
  const L = json?.ListaEESSPrecio;
  if (!Array.isArray(L) || L.length < 5000) throw new Error("MITECO: respuesta incompleta");
  const st = [];
  for (const e of L) {
    const p = String(e.IDProvincia ?? "").padStart(2, "0"); if (!/^\d{2}$/.test(p)) continue;
    const g = num(e[FUELS.g]), s = num(e[FUELS.s]); if (g == null && s == null) continue;
    const muni = String(e.Municipio ?? "");
    st.push([p, muni.split("/").map(normMuni).join("|"), title(e["Rótulo"] ?? "").trim() || "Sin rótulo", title(e["Dirección"] ?? "").trim(), g, s]);
  }
  return { fecha: String(json.Fecha ?? ""), st };
}
