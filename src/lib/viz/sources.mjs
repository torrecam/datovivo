// Descarga y procesamiento de datos del INE para las visualizaciones de Powstats.
// Módulo JS puro: lo usan el servidor de Next (con caché/revalidación) y scripts/build-viz-data.mjs
// (instantánea de respaldo). Sin objetos Date: los periodos se leen de Anyo/T3_Periodo/Fecha como texto
// para que el resultado sea el mismo en un servidor en UTC.

/** @typedef {(path: string, opts?: { timeoutMs?: number }) => Promise<any>} FetchJson */

export const TABLES = {
  pyrObs: 56934, pyrProj: 36643, popProv: 56945, edad: 3199, enve: 1489, esp: 1485, paro: 65349,
  mort: 27153, sal: 28191, ipc: 24077, ipcAlq: 24079,
};
export const TABLE_OP = {
  56934: "ECP", 56945: "ECP", 36643: "PROP", 3199: "IDB", 1489: "IDB", 1485: "IDB", 65349: "EPA",
  27153: "TM", 28191: "EAES", 24077: "IPC", 24079: "IPC",
};

/** Provincia → comunidad autónoma (códigos INE). */
export const PROV_CCAA = {
  "04": "01", "11": "01", "14": "01", "18": "01", "21": "01", "23": "01", "29": "01", "41": "01",
  "22": "02", "44": "02", "50": "02", "33": "03", "07": "04", "35": "05", "38": "05", "39": "06",
  "05": "07", "09": "07", "24": "07", "34": "07", "37": "07", "40": "07", "42": "07", "47": "07", "49": "07",
  "02": "08", "13": "08", "16": "08", "19": "08", "45": "08", "08": "09", "17": "09", "25": "09", "43": "09",
  "03": "10", "12": "10", "46": "10", "06": "11", "10": "11", "15": "12", "27": "12", "32": "12", "36": "12",
  "28": "13", "30": "14", "31": "15", "01": "16", "20": "16", "48": "16", "26": "17", "51": "18", "52": "19",
};

const ymd = (p) => String(p.Fecha).slice(0, 10); // fecha local del INE como texto (sin zona)
const isJan1 = (p) => ymd(p).slice(5) === "01-01";
const meta = (s, re) => (s.MetaData || []).find((m) => re.test(m.T3_Variable || ""));
const provCode = (s) => {
  const m = meta(s, /^(Provincias|Total Nacional)$/);
  if (m) return m.T3_Variable === "Total Nacional" ? "00" : m.Codigo;
  const any = (s.MetaData || []).find((x) => x.Nombre === "Total Nacional");
  return any ? "00" : null;
};
/** Edad desde el nombre: {age, agg} o null para «Todas las edades». */
function ageOf(text) {
  let m = text.match(/(?:^|\. )(\d+) y más años/);
  if (m) return { age: Number(m[1]), agg: true };
  m = text.match(/(?:^|\. )(\d+) años?(?:\.|$)/);
  if (m) return { age: Number(m[1]), agg: false };
  return null;
}
const sexOf = (text) => (/(^|\. )Hombres(\.|$)/.test(text) ? "H" : /(^|\. )Mujeres(\.|$)/.test(text) ? "M" : null);

/** Pirámide nacional observada (1971-…) + proyección del INE. */
export async function loadPyramid(fetchJson) {
  const [obs, proj] = await Promise.all([
    fetchJson(`DATOS_TABLA/${TABLES.pyrObs}?nult=400&tip=A`, { timeoutMs: 60000 }),
    fetchJson(`DATOS_TABLA/${TABLES.pyrProj}?nult=200&tip=A`, { timeoutMs: 60000 }),
  ]);
  // Observado
  const singles = { H: {}, M: {} }, ge85 = { H: {}, M: {} }, ge100 = { H: {}, M: {} }, ge105 = { H: {}, M: {} };
  const years = new Set();
  for (const s of obs) {
    const n = s.Nombre || ""; if (/Todas las edades/.test(n)) continue;
    const sx = sexOf(n); if (!sx) continue;
    const a = ageOf(n); if (!a) continue;
    const dupFirst = /^(Hombres|Mujeres)\./.test(n);
    for (const p of s.Data || []) {
      if (!isJan1(p) || p.Valor == null) continue;
      const y = Number(ymd(p).slice(0, 4)); years.add(y);
      if (!a.agg) { (singles[sx][y] ||= {})[a.age] = p.Valor; }
      else if (a.age === 85 && !dupFirst) ge85[sx][y] = p.Valor;
      else if (a.age === 100) ge100[sx][y] = p.Valor;
      else if (a.age === 105) ge105[sx][y] = p.Valor;
    }
  }
  const obsYears = [...years].sort((a, b) => a - b);
  const rowObs = (sx, y) => {
    const r = new Array(101).fill(0); const s = singles[sx][y] || {};
    for (const [k, v] of Object.entries(s)) r[Math.min(100, Number(k))] += v;
    if (ge105[sx][y] != null) r[100] += ge105[sx][y];
    const has85 = [86, 90, 95].some((a) => s[a] != null);
    let spread = false;
    if (!has85 && ge85[sx][y] != null) { r[85] = ge85[sx][y]; spread = true; }
    else if (s[100] == null && ge100[sx][y] != null) r[100] = ge100[sx][y];
    return { r, spread };
  };
  const ref = obsYears.includes(1990) ? 1990 : obsYears[Math.floor(obsYears.length / 2)];
  const men = [], women = []; let spreadUntil = null;
  for (const [sx, arr] of [["H", men], ["M", women]]) {
    const shape = rowObs(sx, ref).r.slice(85); const tot = shape.reduce((a, b) => a + b, 0);
    for (const y of obsYears) {
      const { r, spread } = rowObs(sx, y);
      if (spread) { const t = r[85]; for (let k = 0; k <= 15; k++) r[85 + k] = (t * shape[k]) / tot; spreadUntil = Math.max(spreadUntil ?? 0, y); }
      arr.push(r.map(Math.round));
    }
  }
  const obsLast = obsYears[obsYears.length - 1];
  // Proyección
  const pr = { H: {}, M: {} }; const pYears = new Set();
  for (const s of proj) {
    const n = s.Nombre || ""; if (/Todas las edades/.test(n)) continue;
    const sx = sexOf(n); if (!sx) continue; const a = ageOf(n); if (!a) continue;
    for (const p of s.Data || []) {
      if (p.Valor == null) continue; const y = Number(ymd(p).slice(0, 4)); pYears.add(y);
      ((pr[sx][y] ||= new Array(101).fill(0)))[Math.min(100, a.age)] += p.Valor;
    }
  }
  const projYears = [...pYears].filter((y) => y > obsLast).sort((a, b) => a - b);
  const sum = (r) => r.reduce((a, b) => a + b, 0);
  const projAtObs = pr.H[obsLast] && pr.M[obsLast] ? Math.round(sum(pr.H[obsLast]) + sum(pr.M[obsLast])) : null;
  for (const y of projYears) { men.push(pr.H[y].map(Math.round)); women.push(pr.M[y].map(Math.round)); }
  const iLast = obsYears.length - 1;
  return {
    years: [...obsYears, ...projYears], obsLast, spread85Until: spreadUntil,
    obsTotalLast: sum(men[iLast]) + sum(women[iLast]), projTotalAtObs: projAtObs, men, women,
  };
}

/** Indicadores provinciales para el mapa y «Cara a cara». */
export async function loadProvincial(fetchJson) {
  const [popA, popB, edad, enve, esp, paro] = await Promise.all([
    fetchJson(`DATOS_TABLA/${TABLES.popProv}?tv=356:15668&tv=18:451&date=19710101:20101231&tip=AM`, { timeoutMs: 60000 }),
    fetchJson(`DATOS_TABLA/${TABLES.popProv}?tv=356:15668&tv=18:451&date=20110101:20301231&tip=AM`, { timeoutMs: 60000 }),
    fetchJson(`DATOS_TABLA/${TABLES.edad}?tv=18:451&nult=70&tip=AM`),
    fetchJson(`DATOS_TABLA/${TABLES.enve}?nult=70&tip=AM`),
    fetchJson(`DATOS_TABLA/${TABLES.esp}?tv=18:451&nult=70&tip=AM`),
    fetchJson(`DATOS_TABLA/${TABLES.paro}?tv=3:283910&tv=18:454&nult=120&tip=AM`),
  ]);
  const names = {};
  const annual = (lists, jan1Only) => {
    const byCode = {}; const labels = new Set();
    for (const list of lists) for (const s of list) {
      const c = provCode(s); if (!c) continue;
      const pm = meta(s, /^Provincias$/); if (pm) names[c] = pm.Nombre;
      const m = (byCode[c] ||= {});
      for (const p of s.Data || []) {
        if (p.Valor == null) continue;
        if (jan1Only && !isJan1(p)) continue;
        const y = jan1Only ? ymd(p).slice(0, 4) : String(p.Anyo); m[y] = p.Valor; labels.add(y);
      }
    }
    const ls = [...labels].sort();
    const values = Object.fromEntries(Object.entries(byCode).map(([c, m]) => [c, ls.map((l) => (m[l] ?? null))]));
    return { labels: ls, values };
  };
  const quarterly = (list) => {
    const byCode = {}; const keys = new Set();
    for (const s of list) {
      const c = provCode(s); if (!c) continue; const m = (byCode[c] ||= {});
      for (const p of s.Data || []) { if (p.Valor == null) continue; const k = `${p.Anyo}-${p.T3_Periodo}`; m[k] = p.Valor; keys.add(k); }
    }
    const ks = [...keys].sort();
    return { labels: ks.map((k) => { const [y, t] = k.split("-"); return `${t.slice(1)}T ${y}`; }), values: Object.fromEntries(Object.entries(byCode).map(([c, m]) => [c, ks.map((k) => m[k] ?? null)])) };
  };
  const out = {
    pop: annual([popA, popB], true), edad: annual([edad]), enve: annual([enve]), esp: annual([esp]), paro: quarterly(paro),
  };
  const fix = (n) => n.replace(/^(.+), (La|El|Las|Los|A|O|Illes)$/, "$2 $1");
  const provinces = Object.keys(PROV_CCAA).map((c) => ({ code: c, name: fix(names[c] || c) })).sort((a, b) => a.name.localeCompare(b.name, "es"));
  return { provinces, ...out };
}

/** Datos para «Tu vida en datos» salvo las edades por provincia. */
export async function loadLifeBase(fetchJson) {
  const [exH, exM, svH, svM, sal, ipc, alq] = await Promise.all([
    fetchJson(`DATOS_TABLA/${TABLES.mort}?tv=260:284290&tv=18:452&nult=1&tip=A`),
    fetchJson(`DATOS_TABLA/${TABLES.mort}?tv=260:284290&tv=18:453&nult=1&tip=A`),
    fetchJson(`DATOS_TABLA/${TABLES.mort}?tv=260:311512&tv=18:452&nult=1&tip=A`),
    fetchJson(`DATOS_TABLA/${TABLES.mort}?tv=260:311512&tv=18:453&nult=1&tip=A`),
    fetchJson(`DATOS_TABLA/${TABLES.sal}?tv=18:451&nult=1&tip=AM`),
    fetchJson(`DATOS_TABLA/${TABLES.ipc}?nult=900&tip=A`),
    fetchJson(`DATOS_TABLA/${TABLES.ipcAlq}?nult=900&tip=A`),
  ]);
  const byAge = (list) => { const r = new Array(101).fill(null); let year = null;
    for (const s of list) { const a = ageOf(s.Nombre || ""); if (!a) continue; const p = (s.Data || [])[0]; if (p) { r[Math.min(100, a.age)] = p.Valor; year = p.Anyo; } }
    return { r, year }; };
  const e1 = byAge(exH), e2 = byAge(exM), s1 = byAge(svH), s2 = byAge(svM);
  const PCT = { "Percentil 10": "p10", "Cuartil inferior": "q1", Mediana: "med", "Cuartil superior": "q3", "Percentil 90": "p90", Media: "mean" };
  const salaries = {}; let salYear = null;
  for (const s of sal) {
    const cc = meta(s, /Comunidades/); const code = cc ? cc.Codigo : (s.Nombre || "").includes("Total Nacional") ? "00" : null;
    const k = Object.entries(PCT).find(([n]) => (s.Nombre || "").includes(`. ${n}.`))?.[1];
    const p = (s.Data || [])[0]; if (!code || !k || !p) continue;
    (salaries[code] ||= {})[k] = p.Valor; salYear = p.Anyo;
  }
  const monthly = (list) => { const m = {}; for (const p of (list[0]?.Data || [])) { const mm = String(p.T3_Periodo || "").match(/^M(\d{2})$/); if (mm && p.Valor != null) m[`${p.Anyo}-${mm[1]}`] = p.Valor; } return m; };
  return { ex: { H: e1.r, M: e2.r }, sv: { H: s1.r, M: s2.r }, mortYear: e1.year, salaries, salYear, ipc: monthly(ipc), ipcAlq: monthly(alq) };
}

/** Población a 1 de enero por edad simple y sexo, por provincia y total nacional (último año). */
export async function loadProvAges(fetchJson) {
  const [h, m] = await Promise.all([
    fetchJson(`DATOS_TABLA/${TABLES.popProv}?tv=18:452&nult=1&tip=AM`, { timeoutMs: 120000 }),
    fetchJson(`DATOS_TABLA/${TABLES.popProv}?tv=18:453&nult=1&tip=AM`, { timeoutMs: 120000 }),
  ]);
  const out = {}; let date = null;
  for (const [sx, list] of [["H", h], ["M", m]]) for (const s of list) {
    const c = provCode(s); const a = ageOf(s.Nombre || ""); if (!c || !a) continue;
    if (a.agg && a.age !== 100) continue;
    const p = (s.Data || [])[0]; if (!p || p.Valor == null) continue; date = ymd(p);
    const row = ((out[c] ||= { H: new Array(101).fill(0), M: new Array(101).fill(0) }))[sx];
    if (a.agg) row[100] = p.Valor; else if (a.age < 100) row[a.age] = p.Valor;
  }
  return { date, ages: out };
}

/** Fecha de última modificación (texto del INE) de cada tabla usada. */
export async function loadTableDates(fetchJson) {
  const ops = [...new Set(Object.values(TABLE_OP))];
  const lists = await Promise.all(ops.map((o) => fetchJson(`TABLAS_OPERACION/${o}`).catch(() => [])));
  const ids = new Set(Object.keys(TABLE_OP).map(Number)); const out = {};
  for (const l of lists) for (const t of l) if (ids.has(t.Id)) out[t.Id] = { name: t.Nombre, updated: t.Ultima_Modificacion || null };
  return out;
}
