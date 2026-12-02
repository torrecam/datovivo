// Instantáneas de respaldo de los datos cruzados (src/data/cruces/*.json).
// Uso: npm run cruces:data   (≈2-3 min; descarga ~60 MB de MIVAU, SEPE, INE, BdE y Eurostat).
// Frecuencia recomendada: mensual (SEPE publica a primeros de mes; SERPAVI y ADRH son anuales).
import { writeFileSync, readFileSync } from "node:fs";
import { URLS, parseEuribor, parseTasado, loadEurostat, parseSerpavi, parseSepe, ineByMuni } from "../src/lib/cruces/sources.mjs";

const UA = { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)" };
async function get(url, { as = "text", enc = "utf-8", timeoutMs = 180000 } = {}) {
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(timeoutMs) });
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      if (as === "json") return await r.json();
      return new TextDecoder(enc).decode(await r.arrayBuffer());
    } catch (e) { if (i === 4) throw e; console.warn("reintento", i + 1, url.slice(0, 90), e.message); await new Promise((r) => setTimeout(r, 3000 * (i + 1))); }
  }
}
const ine = async (path) => { const j = await get(`${URLS.ine}/${path}`, { as: "json" }); if (!Array.isArray(j)) throw new Error(`INE ${path}`); return j; };
const out = (name, data) => writeFileSync(new URL(`../src/data/cruces/${name}.json`, import.meta.url), JSON.stringify({ fetchedAt: new Date().toISOString(), ...data }));
const catalog = JSON.parse(readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"));
const PROV = Object.fromEntries(catalog.provincias.map((p) => [p.code, p.name]));
const pretty = (n) => n.replace(/^(.*), (La|El|Los|Las|O|A|Os|As|Es|Sa|Ses|Els|Les)$/, "$2 $1").replace(/^(.*), L'$/, "L'$1").replace(/^(.*) \((La|El|Los|Las)\)$/, "$2 $1");
const t0 = Date.now(); const lap = (m) => console.log(m, ((Date.now() - t0) / 1000).toFixed(0), "s");

// 1. Fuentes ligeras (también se consultan en vivo desde el servidor)
const [eur, tas, europa] = await Promise.all([
  get(URLS.euribor, { as: "json" }).then(parseEuribor),
  get(URLS.tasado).then(parseTasado),
  loadEurostat((u) => get(u, { as: "json" })),
]);
out("euribor", eur); out("tasado", { prov: tas }); out("europa", europa); lap("euribor/tasado/eurostat ok");

// 2. Padrón (código y nombre oficial de todos los municipios) y renta (ADRH)
const pob = ineByMuni(await ine("DATOS_TABLA/29005?nult=1&tip=AM"), (x) => x.MetaData.some((m) => m.T3_Variable === "Sexo" && m.Nombre === "Total") && x.MetaData.some((m) => m.Nombre === "Total habitantes") ? "pop" : null);
lap(`padron ${Object.keys(pob).length}`);
const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const byName = {}; for (const [c, r] of Object.entries(pob)) byName[`${c.slice(0, 2)}|${norm(r.n)}`] = c;
const KEY = { "Renta neta media por hogar": "rh", "Renta neta media por persona": "rp" };
const adrh = {};
const ids = Object.entries(catalog.adrhTables);
for (let i = 0; i < ids.length; i += 6) {
  await Promise.all(ids.slice(i, i + 6).map(async ([p, t]) => {
    // Las tablas grandes con metadatos (tip=AM) llegan cortadas: se piden sin ellos y se cruzan por nombre en la provincia.
    const s = await ine(`DATOS_TABLA/${t}?nult=1`);
    for (const x of s) {
      const m = /^(.+)\. Dato base\. (Renta neta media por (?:hogar|persona))\. $/.exec(x.Nombre);
      if (!m || / (distrito|sección) /.test(m[1])) continue;
      const d = x.Data?.[x.Data.length - 1]; if (d?.Valor == null) continue;
      const code = byName[`${p}|${norm(m[1])}`]; if (!code) continue;
      (adrh[code] ??= {})[KEY[m[2]]] = d.Valor; adrh[code].y = d.Anyo;
    }
  }));
}
lap(`adrh ${Object.keys(adrh).length}`);

// 3. SERPAVI
const ser = parseSerpavi(await get(URLS.serpavi));
const Y = ser.maxYear;
const munis = []; const provAgg = {};
for (const [c, r] of Object.entries(ser.m)) {
  for (const [y, v] of Object.entries(r.y)) {
    if (!v.rent || !v.viv) continue;
    const a = ((provAgg[r.p] ??= {})[y] ??= { w: 0, rent: 0, m2: 0 });
    a.w += v.viv; a.rent += v.rent * v.viv; a.m2 += (v.m2 ?? 0) * v.viv;
  }
  const v = r.y[Y]; const inc = adrh[c];
  if (!v?.rent || !inc?.rh) continue;
  munis.push([c, pretty(pob[c]?.n ?? r.n), r.p, v.rent, v.p25 ?? null, v.p75 ?? null, v.m2 ?? null, v.viv ?? null, inc.rh, inc.rp ?? null, pob[c]?.pop ?? null]);
}
munis.sort((a, b) => a[1].localeCompare(b[1], "es"));
const prov = Object.fromEntries(Object.entries(provAgg).map(([p, ys]) => [p, {
  n: PROV[p] ?? p, rent: Object.fromEntries(Object.entries(ys).map(([y, a]) => [y, Math.round(a.rent / a.w * 10) / 10])),
  m2: Object.fromEntries(Object.entries(ys).map(([y, a]) => [y, Math.round(a.m2 / a.w)])),
}]));
const rentaYear = Object.values(adrh)[0]?.y ?? null;
out("vivienda", { rentYear: Y, rentaYear, munis, prov });
lap(`serpavi ${munis.length} municipios cruzados (de ${Object.keys(ser.m).length})`);

// 4. Radar municipal: SEPE (últimos 24 meses) + padrón + historia del alquiler
const y1 = new Date().getFullYear();
const sepe = {};
for (const y of [y1 - 2, y1 - 1, y1]) {
  let t; try { t = await get(URLS.sepe(y), { enc: "latin1" }); } catch (e) { console.warn("SEPE", y, e.message); continue; }
  for (const [c, r] of Object.entries(parseSepe(t))) { const s = (sepe[c] ??= { n: r.n, p: r.p, m: {} }); Object.assign(s.m, r.m); }
}
const allMonths = [...new Set(Object.values(sepe).flatMap((r) => Object.keys(r.m)))].sort();
const months = allMonths.slice(-24); const last = months[months.length - 1];
const rm = {}; const pt = {}; const es = { pop: 0, paro: months.map(() => 0) };
for (const [c, r] of Object.entries(sepe)) {
  const paro = months.map((m) => r.m[m]?.t ?? null); const L = r.m[last]; const pop = pob[c]?.pop ?? null;
  const hist = ser.m[c] ? Object.fromEntries(Object.entries(ser.m[c].y).filter(([, v]) => v.rent).map(([y, v]) => [y, v.rent])) : null;
  rm[c] = [pretty(pob[c]?.n ?? r.n), r.p, pop, paro, L?.b ?? null, L?.s ?? null, hist];
  const P = (pt[r.p] ??= { n: PROV[r.p] ?? r.p, pop: 0, paro: months.map(() => 0) });
  P.pop += pop ?? 0; es.pop += pop ?? 0;
  paro.forEach((v, i) => { if (v > 0) { P.paro[i] += v; es.paro[i] += v; } });
}
out("radar", { months, pobYear: Object.values(pob)[0]?.y ?? null, munis: rm, prov: pt, es });
lap(`radar ${Object.keys(rm).length} municipios, ${months[0]}–${last}`);
