// Genera src/data/viz/mapa-provincias.json (trazados SVG precalculados) a partir de
// data-src/ign-provincias-simplificado.geojson.
// Fuente: IGN, servicio WFS INSPIRE «Unidades administrativas» (https://www.ign.es/wfs-inspire/unidades-administrativas),
// nivel Provincia, licencia CC BY 4.0 (scne.es). Simplificado con mapshaper (-simplify 0.4% keep-shapes,
// -filter-islands min-area=8km2). Canarias se desplaza a un recuadro.
import { readFileSync, writeFileSync } from "node:fs";
const g = JSON.parse(readFileSync(new URL("../data-src/ign-provincias-simplificado.geojson", import.meta.url)));
const K = Math.cos((40 * Math.PI) / 180);
const shift = (code) => (code === "35" || code === "38" ? [9.0, 7.9] : [0, 0]);
const all = [];
const feats = g.features.map((f) => {
  const code = f.properties.cod_prov;
  const [dx, dy] = shift(code);
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = polys.map((p) => p[0].map(([x, y]) => [(x + dx) * K, -(y + dy)]));
  rings.flat().forEach((pt) => all.push(pt));
  return { code, rings };
});
const minx = Math.min(...all.map((p) => p[0])), maxx = Math.max(...all.map((p) => p[0]));
const miny = Math.min(...all.map((p) => p[1])), maxy = Math.max(...all.map((p) => p[1]));
const W = 1000, sc = W / (maxx - minx), H = Math.round((maxy - miny) * sc);
const out = {};
for (const { code, rings } of feats) {
  const d = rings.map((r) => "M" + r.map(([x, y]) => `${((x - minx) * sc).toFixed(1)},${((y - miny) * sc).toFixed(1)}`).join("L") + "Z").join("");
  out[code] = d;
}
// recuadro de Canarias
const can = feats.filter((f) => f.code === "35" || f.code === "38").flatMap((f) => f.rings.flat());
const box = [Math.min(...can.map((p) => p[0])), Math.min(...can.map((p) => p[1])), Math.max(...can.map((p) => p[0])), Math.max(...can.map((p) => p[1]))]
  .map((v, i) => (i % 2 === 0 ? (v - minx) * sc : (v - miny) * sc));
writeFileSync(new URL("../src/data/viz/mapa-provincias.json", import.meta.url), JSON.stringify({
  w: W, h: H, canarias: box.map((v) => Math.round(v)), paths: out,
  source: "IGN · Unidades administrativas (WFS INSPIRE), CC BY 4.0, simplificado",
}));
console.log("ok", Object.keys(out).length, W, H);
