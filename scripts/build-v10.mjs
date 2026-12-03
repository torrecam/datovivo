// Instantáneas de respaldo de v10 (src/data/cruces/{empleo,reloj,puntos}.json). Uso: npm run v10:data (≈30 s).
// puntos.json: coordenadas de los municipios (Wikidata, CC0) proyectadas como el mapa de provincias del IGN (scripts/build-map.mjs).
import { readFileSync, writeFileSync } from "node:fs";
import { URL10, WIKIDATA_SPARQL, WIKIDATA_Q, parseEpa, parseMonthly, joinReloj, makeProjector, parseWikidataCsv } from "../src/lib/cruces/v10.mjs";
const UA = { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)" };
async function get(url, text = false) {
  for (let i = 0; i < 5; i++) {
    try { const r = await fetch(url, { headers: { ...UA, Accept: text ? "text/csv" : "application/json" }, signal: AbortSignal.timeout(180000) }); if (!r.ok) throw new Error(String(r.status)); return text ? await r.text() : await r.json(); }
    catch (e) { if (i === 4) throw e; console.warn("reintento", i + 1, e.message); await new Promise((r) => setTimeout(r, 4000 * (i + 1))); }
  }
}
const out = (name, data) => { const s = JSON.stringify({ fetchedAt: new Date().toISOString(), ...data }); writeFileSync(new URL(`../src/data/cruces/${name}.json`, import.meta.url), s); console.log(name, (s.length / 1e3).toFixed(0), "kB"); };
const [epa, emn, edes, csv] = await Promise.all([get(URL10.epa).then(parseEpa), get(URL10.emn).then((x) => parseMonthly(x)), get(URL10.edes).then((x) => parseMonthly(x)), get(`${WIKIDATA_SPARQL}?query=${encodeURIComponent(WIKIDATA_Q)}`, true)]);
out("empleo", epa); out("reloj", joinReloj(emn, edes));
// misma transformación que build-map.mjs
const g = JSON.parse(readFileSync(new URL("../data-src/ign-provincias-simplificado.geojson", import.meta.url)));
const K = Math.cos((40 * Math.PI) / 180); const all = [];
for (const f of g.features) { const c = f.properties.cod_prov; const [dx, dy] = c === "35" || c === "38" ? [9.0, 7.9] : [0, 0]; const P = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates; for (const p of P) for (const [x, y] of p[0]) all.push([(x + dx) * K, -(y + dy)]); }
const minx = Math.min(...all.map((p) => p[0])), maxx = Math.max(...all.map((p) => p[0])), miny = Math.min(...all.map((p) => p[1]));
const proj = makeProjector({ minx, miny, sc: 1000 / (maxx - minx) });
const ll = parseWikidataCsv(csv); const V = JSON.parse(readFileSync(new URL("../src/data/cruces/vaciado.json", import.meta.url), "utf8"));
const pts = {}; let miss = 0; for (const c of Object.keys(V.munis)) { const p = ll[c]; if (!p) { miss++; continue; } pts[c] = proj(p[0], p[1], c); }
console.log("municipios sin coordenadas:", miss);
out("puntos", { source: "Wikidata (P625, P772), CC0", pts });
