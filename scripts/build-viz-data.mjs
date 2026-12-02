// Instantánea de respaldo de los datos de las visualizaciones (src/data/viz/*.json).
// Uso: npm run viz:data  (tarda ~2 min por las edades por provincia).
import { writeFileSync } from "node:fs";
import { loadPyramid, loadProvincial, loadLifeBase, loadProvAges, loadTableDates } from "../src/lib/viz/sources.mjs";
const BASE = "https://servicios.ine.es/wstempus/js/ES";
async function fetchJson(path, { timeoutMs = 45000 } = {}) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(`${BASE}/${path}`, { signal: AbortSignal.timeout(timeoutMs) });
      const j = await r.json();
      if (j && !Array.isArray(j) && j.status) throw new Error(j.status);
      return j;
    } catch (e) { if (i === 2) throw e; await new Promise((r) => setTimeout(r, 1500)); }
  }
}
const out = (name, data) => writeFileSync(new URL(`../src/data/viz/${name}.json`, import.meta.url), JSON.stringify({ fetchedAt: new Date().toISOString(), ...data }));
const t0 = Date.now();
const [pyr, prov, life, tables] = await Promise.all([loadPyramid(fetchJson), loadProvincial(fetchJson), loadLifeBase(fetchJson), loadTableDates(fetchJson)]);
out("piramide", pyr); out("provincias", prov); out("vida", life); out("tablas", { tables });
console.log("básicos ok", ((Date.now() - t0) / 1000).toFixed(1), "s");
const ages = await loadProvAges(fetchJson); out("edades-provincias", ages);
console.log("edades ok", ((Date.now() - t0) / 1000).toFixed(1), "s");
