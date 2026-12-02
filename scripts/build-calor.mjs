// Instantánea de calor por provincia (src/data/cruces/calor.json) desde Open-Meteo / ERA5.
// Uso: npm run calor:data   (≈4-5 min: 52 peticiones con pausas por los límites de la API gratuita).
// Frecuencia: anual, en enero (cuando ERA5 completa el año anterior; subir LAST en src/lib/cruces/clima.mjs).
// Licencia: CC BY 4.0 (https://open-meteo.com/en/licence). La API gratuita solo se permite para uso no comercial.
import { writeFileSync } from "node:fs";
import { CAPITALES, FIRST, LAST, archiveUrl, countHeat } from "../src/lib/cruces/clima.mjs";

const UA = { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) {
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(90000) });
      if (r.status === 429) throw new Error("429 (límite de la API)");
      if (!r.ok) throw new Error(String(r.status));
      return await r.json();
    } catch (e) { if (i === 5) throw e; console.warn("reintento", i + 1, e.message); await sleep(15000 * (i + 1)); }
  }
}
const cap = {};
for (const [p, [n, lat, lon]] of Object.entries(CAPITALES)) {
  cap[p] = { n, lat, lon, ...countHeat(await get(archiveUrl(lat, lon))) };
  console.log(p, n, cap[p].d35.slice(0, 30).reduce((a, b) => a + b) / 30, cap[p].d35.slice(-30).reduce((a, b) => a + b) / 30);
  await sleep(2500);
}
if (Object.keys(cap).length !== 52) throw new Error("faltan capitales");
writeFileSync(new URL("../src/data/cruces/calor.json", import.meta.url), JSON.stringify({ fetchedAt: new Date().toISOString(), first: FIRST, last: LAST, model: "ERA5 (Open-Meteo best_match)", cap }));
console.log("calor.json ok");
