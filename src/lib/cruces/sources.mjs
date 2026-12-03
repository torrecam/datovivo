// Orígenes y analizadores de los datos cruzados de DatoVivo (vivienda, Europa, ficha municipal).
// Módulo JS puro: lo usan el servidor (datos en vivo con revalidación) y scripts/build-cruces.mjs (instantáneas).
// Lista blanca: solo se piden estas URL fijas; ningún parámetro de usuario llega a una URL externa (sin SSRF).

export const URLS = {
  euribor: "https://app.bde.es/bierest/resources/srdatosapp/listaSeries?idioma=es&series=D_1NBAF472&rango=MAX",
  tasado: "https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP006_01.csv",
  serpavi: "https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP001_01.csv",
  sepe: (y) => `https://sede.sepe.gob.es/es/portaltrabaja/resources/sede/datos_abiertos/datos/Paro_por_municipios_${y}_csv.csv`,
  eurostat: "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data",
  ine: "https://servicios.ine.es/wstempus/js/ES",
};

/** Fichas de fuente (atribución con licencia) que se muestran en cada vista. */
export const SOURCES = {
  serpavi: {
    short: "MIVAU (SERPAVI)", org: "Ministerio de Vivienda y Agenda Urbana (MIVAU)", name: "Sistema Estatal de Referencia del Precio del Alquiler de Vivienda (SERPAVI), fichero VDP001",
    url: "https://www.mivau.gob.es/vivienda/alquila-bien-es-tu-derecho/serpavi",
    license: "Reutilización autorizada citando la fuente y la fecha de última actualización (aviso legal del MIVAU)", licenseUrl: "https://www.mivau.gob.es/ministerio/aviso-legal",
  },
  tasado: {
    short: "MIVAU (valor tasado)", org: "Ministerio de Vivienda y Agenda Urbana (MIVAU)", name: "Valor tasado medio de vivienda libre (€/m²), fichero VDP006",
    url: "https://cdn.mivau.gob.es/portal-web-mivau/Datos_MIVAU/CSV/VDP006_01.csv", license: "Reutilización autorizada citando la fuente y la fecha de última actualización (aviso legal del MIVAU)", licenseUrl: "https://www.mivau.gob.es/ministerio/aviso-legal",
  },
  euribor: {
    short: "Banco de España", org: "Banco de España", name: "Euríbor a un año (serie D_1NBAF472), tipos de referencia oficiales del mercado hipotecario",
    url: "https://www.bde.es/webbe/es/estadisticas/temas/tipos-interes.html",
    license: "Reutilización permitida citando al Banco de España como fuente y sin alterar los datos", licenseUrl: "https://www.bde.es/wbe/es/pie/aviso-legal/",
  },
  sepe: {
    short: "SEPE", org: "Servicio Público de Empleo Estatal (SEPE)", name: "Paro registrado por municipios", url: "https://datos.gob.es/es/catalogo/ea0041513-paro-registrado-por-municipio",
    license: "Creative Commons Atribución 4.0 (CC BY 4.0)", licenseUrl: "https://creativecommons.org/licenses/by/4.0/deed.es",
  },
  eurostat: {
    short: "Eurostat", org: "Eurostat (Comisión Europea)", name: "Estadísticas regionales NUTS 2: nama_10r_2gdp, lfst_r_lfu3rt, demo_r_pjanind2, demo_r_mlifexp, edat_lfse_04",
    url: "https://ec.europa.eu/eurostat/web/regions/database",
    license: "Reutilización libre con reconocimiento de la fuente (Decisión 2011/833/UE)", licenseUrl: "https://ec.europa.eu/eurostat/help/copyright-notice",
  },
  miteco: {
    short: "MITECO", org: "Ministerio para la Transición Ecológica y el Reto Demográfico (MITECO)", name: "Precios de carburantes en las estaciones de servicio (servicio REST de la Dirección General de Energía)",
    url: "https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/help",
    license: "Reutilización libre citando el origen de los datos y la fecha de actualización (aviso legal de datos abiertos del MITECO)", licenseUrl: "https://www.datosabiertos.miteco.gob.es/es/aviso-legal.html",
  },
  openmeteo: {
    short: "Open-Meteo / Copernicus ERA5", org: "Open-Meteo, con datos ERA5 del Copernicus Climate Change Service (C3S)", name: "Historical Weather API: temperaturas máximas y mínimas diarias 1961-2025 (reanálisis ERA5)",
    url: "https://open-meteo.com/en/docs/historical-weather-api",
    license: "Creative Commons Atribución 4.0 (CC BY 4.0); API gratuita solo para uso no comercial. Contiene información modificada del Copernicus Climate Change Service", licenseUrl: "https://open-meteo.com/en/licence",
  },
  wikidata: {
    short: "Wikidata", org: "Wikidata (Fundación Wikimedia)", name: "Coordenadas de los municipios (propiedades P625 y P772, código INE)",
    url: "https://www.wikidata.org/wiki/Property:P772", license: "Dominio público (CC0 1.0)", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.es",
  },
  ign: {
    short: "IGN", org: "Instituto Geográfico Nacional (IGN)", name: "Unidades administrativas: límites de provincias (WFS INSPIRE, simplificado)",
    url: "https://www.ign.es/wfs-inspire/unidades-administrativas", license: "Creative Commons Atribución 4.0 (CC BY 4.0), scne.es", licenseUrl: "https://creativecommons.org/licenses/by/4.0/deed.es",
  },
  ine: {
    short: "INE", org: "Instituto Nacional de Estadística (INE)", name: "Atlas de Distribución de Renta de los Hogares, Padrón continuo e IPC",
    url: "https://www.ine.es", license: "Reutilización citando la fuente (aviso legal del INE)", licenseUrl: "https://www.ine.es/aviso_legal",
  },
};

const num = (s) => { if (s == null) return null; const t = String(s).trim().replace(",", "."); if (!t || t === "null") return null; const v = Number(t); return Number.isFinite(v) ? v : null; };

/** Euríbor mensual: { "YYYY-MM": % }. */
export function parseEuribor(json) {
  const s = Array.isArray(json) ? json[0] : json;
  if (!s?.fechas?.length) throw new Error("BdE: respuesta sin datos");
  const m = {};
  s.fechas.forEach((f, i) => { const v = num(s.valores[i]); if (v != null) m[f.slice(0, 7)] = v; });
  return { m };
}

// Comunidades uniprovinciales: el MIVAU publica su valor en la fila de la comunidad, sin código de provincia.
const UNIPROV = { "Madrid": "28", "Murcia": "30", "Navarra": "31", "Asturias": "33" };

/** Valor tasado de vivienda libre por provincia y trimestre: { "26": { n, q: { "2026-2": 1476.8 } } }. */
export function parseTasado(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const h = lines[0].split(";");
  const ix = (k) => h.findIndex((x) => x.trim().startsWith(k));
  const [iY, iT, iV, iR, iC, iP, iA] = [ix("Año"), ix("Trimestre"), ix("Valor"), ix("Régimen"), ix("CPRO"), ix("Provincia"), ix("Comunidad")];
  const out = {};
  for (const l of lines.slice(1)) {
    const c = l.split(";");
    if (c.length < 6 || c[iR] !== "Libre") continue;
    const v = num(c[iV]); if (v == null) continue;
    let code = c[iC] && c[iC] !== "null" ? c[iC].padStart(2, "0") : null;
    if (!code && c[iP] === "Total CCAA") code = Object.entries(UNIPROV).find(([n]) => (c[iA] ?? "").includes(n))?.[1] ?? null;
    if (!code) continue;
    const y = +c[iY]; if (y < 2007) continue;
    (out[code] ??= { n: code === "28" ? "Madrid" : c[iP], q: {} }).q[`${y}-${c[iT]}`] = v;
  }
  if (Object.keys(out).length < 45) throw new Error("MIVAU VDP006: faltan provincias");
  return out;
}

const EU = new Set("AT BE BG CY CZ DE DK EE EL ES FI FR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK".split(" "));
export const EUROSTAT_IND = [
  { k: "pib", ds: "nama_10r_2gdp", q: "unit=PPS_EU27_2020_HAB", euDs: "nama_10r_2gdp", euQ: "unit=PPS_EU27_2020_HAB" },
  { k: "paro", ds: "lfst_r_lfu3rt", q: "age=Y15-74&sex=T&isced11=TOTAL", euDs: "lfst_r_lfu3rt", euQ: "age=Y15-74&sex=T&isced11=TOTAL" },
  { k: "edad", ds: "demo_r_pjanind2", q: "indic_de=MEDAGEPOP&unit=YR", euDs: "demo_pjanind", euQ: "indic_de=MEDAGEPOP" },
  { k: "vida", ds: "demo_r_mlifexp", q: "age=Y_LT1&sex=T", euDs: "demo_mlexpec", euQ: "age=Y_LT1&sex=T" },
  { k: "univ", ds: "edat_lfse_04", q: "age=Y25-64&sex=T&isced11=ED5-8", euDs: "edat_lfse_04", euQ: "age=Y25-64&sex=T&isced11=ED5-8" },
];
const since = () => new Date().getFullYear() - 4;

function lastByGeo(d) {
  if (!d?.dimension?.geo) throw new Error("Eurostat: respuesta inesperada");
  const dims = d.id, size = d.size, gi = dims.indexOf("geo"), ti = dims.indexOf("time");
  const stride = size.map((_, i) => size.slice(i + 1).reduce((a, b) => a * b, 1));
  const tIdx = d.dimension.time.category.index; const times = Object.keys(tIdx).sort((a, b) => tIdx[a] - tIdx[b]);
  const out = {};
  for (const [g, gix] of Object.entries(d.dimension.geo.category.index)) {
    for (const t of [...times].reverse()) { const v = d.value[String(gix * stride[gi] + tIdx[t] * stride[ti])]; if (v != null) { out[g] = { v, y: t, n: d.dimension.geo.category.label[g] }; break; } }
  }
  return out;
}

/** Cinco indicadores regionales (NUTS 2 de la UE-27) y su media UE-27. */
export async function loadEurostat(fetchJson) {
  const regs = {}; const eu = {}; const years = {};
  await Promise.all(EUROSTAT_IND.map(async (i) => {
    const [r, e] = await Promise.all([
      fetchJson(`${URLS.eurostat}/${i.ds}?${i.q}&geoLevel=nuts2&sinceTimePeriod=${since()}&format=JSON&lang=EN`),
      fetchJson(`${URLS.eurostat}/${i.euDs}?${i.euQ}&geo=EU27_2020&sinceTimePeriod=${since()}&format=JSON&lang=EN`),
    ]);
    const L = lastByGeo(r);
    for (const [g, x] of Object.entries(L)) {
      if (g.length !== 4 || !EU.has(g.slice(0, 2)) || g.endsWith("Z")) continue;
      (regs[g] ??= { c: g, n: x.n, v: {} }).v[i.k] = x.v;
      years[i.k] = years[i.k] && years[i.k] > x.y ? years[i.k] : x.y;
    }
    const E = lastByGeo(e).EU27_2020; if (!E) throw new Error(`Eurostat: sin media UE en ${i.euDs}`);
    eu[i.k] = E.v;
  }));
  const regions = Object.values(regs).filter((r) => EUROSTAT_IND.every((i) => r.v[i.k] != null)).sort((a, b) => a.c.localeCompare(b.c));
  if (regions.length < 200) throw new Error("Eurostat: demasiadas pocas regiones");
  return { regions, eu, years };
}

/** SERPAVI (VDP001): vivienda colectiva por municipio y año → mediana, P25, P75, m² y nº de viviendas. */
export function parseSerpavi(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const m = {}; let maxYear = 0;
  for (const l of lines.slice(1)) {
    const c = l.split(";"); if (c.length < 9 || c[5] !== "COLECTIVA") continue;
    const y = +c[7], v = num(c[8]); if (!y || v == null) continue;
    const code = c[2].padStart(5, "0"); const r = (m[code] ??= { n: c[3], p: c[0].padStart(2, "0"), y: {} });
    const k = { "PRECIO|MEDIANA": "rent", "PRECIO|PERCENT25": "p25", "PRECIO|PERCENT75": "p75", "SUPERFICIE|MEDIANA": "m2", "VIVIENDA|RECUENTO": "viv" }[`${c[4]}|${c[6]}`];
    if (!k) continue;
    (r.y[y] ??= {})[k] = v; if (y > maxYear) maxYear = y;
  }
  return { m, maxYear };
}

/** SEPE: CSV latino-1 del año con paro registrado por municipio y mes. */
export function parseSepe(text) {
  const out = {};
  for (const l of text.split(/\r?\n/)) {
    const c = l.split(";"); if (!/^\d{6}$/.test(c[0] ?? "")) continue;
    const mes = `${c[0].slice(0, 4)}-${c[0].slice(4)}`; const code = c[6].padStart(5, "0");
    const v = (s) => (String(s).trim().startsWith("<") ? -1 : num(s));
    (out[code] ??= { n: c[7].trim(), p: String(c[4]).padStart(2, "0"), m: {} }).m[mes] = { t: v(c[8]), b: c.slice(9, 15).map(v), s: c.slice(15, 20).map(v) };
  }
  return out;
}

/** INE DATOS_TABLA con tip=AM: valor por código de municipio para una variable dada. */
export function ineByMuni(series, pick) {
  const out = {};
  for (const s of series) {
    const mu = s.MetaData?.find((x) => x.T3_Variable === "Municipios"); if (!mu?.Codigo || !s.Data?.length) continue;
    const key = pick(s); if (!key) continue;
    const d = s.Data[s.Data.length - 1]; if (d?.Valor == null) continue;
    (out[mu.Codigo] ??= { n: mu.Nombre })[key] = d.Valor; out[mu.Codigo].y = d.Anyo;
  }
  return out;
}
