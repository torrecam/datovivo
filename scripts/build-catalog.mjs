// Genera src/data/catalog.json a partir de la API JSON pública del INE.
// Contiene solo identificadores (códigos de series, tablas y filtros), no datos:
// los valores se consultan siempre en tiempo real a la API del INE.
// Uso: npm run catalog
import { writeFile } from "node:fs/promises";

const BASE = "https://servicios.ine.es/wstempus/js/ES";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${BASE}/${path}`);
      const text = await res.text();
      return JSON.parse(text);
    } catch (e) {
      console.warn(`Reintento ${i + 1} ${path}: ${e.message}`);
      await sleep(1500 * (i + 1));
    }
  }
  throw new Error(`No se pudo obtener ${path}`);
}

const meta = (s) => Object.fromEntries(s.MetaData.map((m) => [m.T3_Variable, m]));

const CCAA_LABELS = {
  "00": "España", "01": "Andalucía", "02": "Aragón", "03": "Asturias, Principado de",
  "04": "Balears, Illes", "05": "Canarias", "06": "Cantabria", "07": "Castilla y León",
  "08": "Castilla-La Mancha", "09": "Cataluña", "10": "Comunitat Valenciana", "11": "Extremadura",
  "12": "Galicia", "13": "Madrid, Comunidad de", "14": "Murcia, Región de",
  "15": "Navarra, Comunidad Foral de", "16": "País Vasco", "17": "Rioja, La", "18": "Ceuta", "19": "Melilla",
};

function niceName(n) {
  // "Rioja, La" -> "La Rioja"; "Madrid, Comunidad de" -> "Comunidad de Madrid"
  const m = n.match(/^(.*), (La|El|Las|Los|Illes|A|Les|Principado de|Comunidad de|Región de|Comunidad Foral de)$/);
  return m ? `${m[2]} ${m[1]}` : n;
}

async function main() {
  // ---- Panel CCAA: paro (14506), IPC anual (76140), población (56940)
  const [epa, ipcCcaa, pob] = await Promise.all([
    get("DATOS_TABLA/14506?nult=1&tip=AM"),
    get("DATOS_TABLA/76140?nult=1&tip=AM"),
    get("DATOS_TABLA/56940?nult=1&tip=AM"),
  ]);
  const ccaa = {};
  const geo = (m) => (m["Comunidades y Ciudades Autónomas"] || m["Total Nacional"] || m["Totales Territoriales"])?.Codigo;
  for (const s of epa) {
    const m = meta(s);
    if (m["Sexo"]?.Nombre !== "Ambos sexos" || m["Totales de edad"]?.Nombre !== "Total") continue;
    if (!m["Tipo de dato"]?.Nombre?.startsWith("Tasa de paro")) continue;
    const g = geo(m); if (!g) continue;
    (ccaa[g] ??= {}).paro = s.COD;
  }
  for (const s of ipcCcaa) {
    const m = meta(s);
    if (m["Índices y Tasas"]?.Nombre !== "Variación anual") continue;
    const g = geo(m); if (!g) continue;
    (ccaa[g] ??= {}).ipc = s.COD;
  }
  for (const s of pob) {
    const m = meta(s);
    if (m["Sexo"]?.Nombre !== "Total" || m["Totales de edad"]?.Nombre !== "Todas las edades") continue;
    const g = geo(m); if (!g) continue;
    (ccaa[g] ??= {}).poblacion = s.COD;
  }
  const ccaaList = Object.entries(ccaa)
    .filter(([c]) => CCAA_LABELS[c])
    .map(([code, v]) => ({ code, name: niceName(CCAA_LABELS[code]), ...v }))
    .sort((a, b) => a.code.localeCompare(b.code));

  // ---- IPC provincial (76141) y ponderaciones (76166)
  const ipcProv = await get("DATOS_TABLA/76141?nult=1&tip=AM");
  const provincias = {};
  const grupos = {};
  for (const s of ipcProv) {
    const m = meta(s);
    const p = m["Provincias"] || m["Totales Territoriales"];
    if (!p) continue;
    const isNat = !m["Provincias"];
    provincias[p.Codigo] ??= {
      code: p.Codigo,
      name: isNat ? "España" : niceName(p.Nombre),
      tv: isNat ? `349:${p.Id}` : `115:${p.Id}`,
    };
    const g = m["Grupos ECOICOP"];
    if (g && g.Codigo !== "00") grupos[g.Codigo] ??= g.Nombre;
  }
  const provList = Object.values(provincias).sort((a, b) => a.code.localeCompare(b.code));

  // ---- Termómetro del alquiler: IPVA municipios > 10.000 hab (59060), ADRH (tabla por provincia), VTE (39366)
  const [ipva, vte, adrhTabs] = await Promise.all([
    get("DATOS_TABLA/59060?nult=1&tip=AM"),
    get("DATOS_TABLA/39366?nult=1&tip=AM"),
    get("TABLAS_OPERACION/ADRH"),
  ]);
  const munis = {};
  for (const s of ipva) {
    const m = meta(s);
    if (!m["Municipios"] || m["Tamaño de la vivienda"]?.Nombre !== "Total" || m["Tipo de dato"]?.Nombre !== "Índice") continue;
    munis[m["Municipios"].Codigo] = { code: m["Municipios"].Codigo, name: m["Municipios"].Nombre, ipva: s.COD };
  }
  const vteBy = {};
  for (const s of vte) {
    const m = meta(s);
    if (!m["Municipios"] || !/^Porcentaje de viviendas turísticas/.test(m["Concepto turístico"]?.Nombre || "")) continue;
    if (m["Tipo de dato"]?.Nombre !== "Dato base") continue;
    vteBy[m["Municipios"].Codigo] = s.COD;
  }
  const renta = adrhTabs.filter((t) => t.Nombre === "Indicadores de renta media y mediana");
  const adrhTables = {};
  const adrhBy = {};
  for (const t of renta) {
    // tv=482:284048 -> SALDOS CONTABLES = "Renta neta media por persona" (evita el límite de volumen)
    let d;
    try { d = await get(`DATOS_TABLA/${t.Id}?nult=1&tip=AM&tv=482:284048`); } catch { continue; }
    if (!Array.isArray(d)) { console.warn(`Tabla ${t.Id}:`, d?.status); continue; }
    const provCount = {};
    for (const s of d) {
      const m = meta(s);
      const mu = m["Municipios"];
      if (!mu || m["Distritos"] || m["Secciones"] || m["Tipo de dato"]?.Nombre !== "Dato base") continue;
      adrhBy[mu.Codigo] = { cod: s.COD, table: t.Id };
      provCount[mu.Codigo.slice(0, 2)] = (provCount[mu.Codigo.slice(0, 2)] || 0) + 1;
    }
    const top = Object.entries(provCount).sort((a, b) => b[1] - a[1])[0];
    // Las tablas provinciales tienen todos sus municipios en una sola provincia
    if (top && Object.keys(provCount).length === 1) adrhTables[top[0]] = t.Id;
    await sleep(150);
  }
  const municipios = Object.values(munis)
    .map((mu) => ({
      ...mu,
      prov: mu.code.slice(0, 2),
      adrh: adrhBy[mu.code]?.cod ?? null,
      adrhTable: adrhBy[mu.code]?.table ?? adrhTables[mu.code.slice(0, 2)] ?? null,
      vte: vteBy[mu.code] ?? null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const catalog = {
    generatedAt: new Date().toISOString(),
    note: "Identificadores de series y tablas del INE. Los valores se consultan en tiempo real.",
    ccaa: ccaaList,
    provincias: provList,
    grupos: Object.entries(grupos).sort().map(([code, name]) => ({ code, name })),
    adrhTables,
    municipios,
  };
  await writeFile(new URL("../src/data/catalog.json", import.meta.url), JSON.stringify(catalog, null, 1));
  console.log(`CCAA: ${ccaaList.length}, provincias: ${provList.length}, grupos: ${catalog.grupos.length}, municipios: ${municipios.length}, ` +
    `con renta: ${municipios.filter((m) => m.adrh).length}, con VUT: ${municipios.filter((m) => m.vte).length}, tablas ADRH: ${Object.keys(adrhTables).length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
