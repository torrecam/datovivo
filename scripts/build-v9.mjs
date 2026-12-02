// Instantáneas de respaldo de v9 (src/data/cruces/{migraciones,ipc}.json). Uso: npm run v9:data (≈20 s).
// La carrera y las burbujas reutilizan vaciado.json (npm run vaciado:data) y radar.json (npm run cruces:data).
import { writeFileSync } from "node:fs";
import { URL9, parseMig, parseIpc } from "../src/lib/cruces/v9.mjs";
const UA = { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)" };
async function get(url) {
  for (let i = 0; i < 5; i++) {
    try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(180000) }); if (!r.ok) throw new Error(String(r.status)); return await r.json(); }
    catch (e) { if (i === 4) throw e; console.warn("reintento", i + 1, e.message); await new Promise((r) => setTimeout(r, 4000 * (i + 1))); }
  }
}
const out = (name, data) => { const s = JSON.stringify({ fetchedAt: new Date().toISOString(), ...data }); writeFileSync(new URL(`../src/data/cruces/${name}.json`, import.meta.url), s); console.log(name, (s.length / 1e3).toFixed(0), "kB"); };
const [mig, ipc] = await Promise.all([get(URL9.mig).then(parseMig), get(URL9.ipc).then(parseIpc)]);
out("migraciones", mig); out("ipc", ipc);
