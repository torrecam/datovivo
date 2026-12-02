// Comprueba las instantáneas v9 (sin red). Uso: npm run test:v9
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parseMig, parseIpc } from "../src/lib/cruces/v9.mjs";
const load = (n) => JSON.parse(readFileSync(new URL(`../src/data/cruces/${n}.json`, import.meta.url), "utf8"));
const m = load("migraciones"), i = load("ipc"); let ok = 0; const test = (n, f) => { f(); ok++; console.log("✓", n); };
test("migraciones: 52 provincias, desde 2021, sin flujos internos", () => {
  assert.equal(Object.keys(m.prov).length, 52); assert.equal(m.years[0], 2021);
  const y = m.m[m.years.at(-1)]; assert.ok(!Object.keys(y).some((k) => k.slice(0, 2) === k.slice(3)));
  const inn = Object.entries(y).filter(([k]) => k.endsWith("-26")).reduce((s, [, v]) => s + v, 0); assert.ok(inn > 3000 && inn < 20000, `La Rioja ${inn}`);
  const tot = Object.values(y).reduce((s, v) => s + v, 0); assert.ok(tot > 500000 && tot < 900000, `total ${tot}`);
});
test("ipc: tasa anual mensual desde 1962, máximo > 20 % en los setenta", () => {
  assert.equal(i.s[0][0].slice(0, 4), "1962"); const pk = i.s.reduce((a, b) => (b[1] > a[1] ? b : a)); assert.ok(pk[1] > 20 && pk[0] < "1980", String(pk));
});
test("parsers rechazan respuestas incompletas", () => { assert.throws(() => parseMig([])); assert.throws(() => parseIpc({ Data: [] })); });
console.log(`${ok} pruebas superadas`);
