// Instantánea de respaldo de los precios de carburantes (src/data/cruces/carburantes.json).
// Uso: npm run carburantes:data. El servidor consulta MITECO en vivo cada 30 min; esto solo se usa si MITECO no responde.
import { writeFileSync } from "node:fs";
import { CARB_URL, parseCarburantes } from "../src/lib/cruces/carburantes.mjs";
const r = await fetch(CARB_URL, { headers: { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)", Accept: "application/json" }, signal: AbortSignal.timeout(120000) });
if (!r.ok) throw new Error(String(r.status));
const d = parseCarburantes(await r.json());
writeFileSync(new URL("../src/data/cruces/carburantes.json", import.meta.url), JSON.stringify({ fetchedAt: new Date().toISOString(), ...d }));
console.log("carburantes.json", d.st.length, d.fecha);
