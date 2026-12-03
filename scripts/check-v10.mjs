// Comprueba las instantáneas v10 (sin red). Uso: npm run test:v10
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parseEpa, parseMonthly, parseWikidataCsv, makeProjector } from "../src/lib/cruces/v10.mjs";
const load = (n, d = "cruces") => JSON.parse(readFileSync(new URL(`../src/data/${d}/${n}.json`, import.meta.url), "utf8"));
const E = load("empleo"), R = load("reloj"), P = load("puntos"), V = load("vaciado"), G = load("mapa-provincias", "viz"); let ok = 0; const test = (n, f) => { f(); ok++; console.log("✓", n); };
test("empleo: EPA desde 2008T1, 52 provincias + España, servicios > 60 % del total", () => {
  assert.equal(E.q[0], "2008T1"); assert.equal(Object.keys(E.s).length, 53); const L = E.s["00"].at(-1); const tot = L.reduce((a, b) => a + b, 0);
  assert.ok(tot > 18000 && tot < 26000, `total ${tot}`); assert.ok(L[3] / tot > 0.6);
  const sum = Object.entries(E.s).filter(([c]) => c !== "00").reduce((a, [, s]) => a + s.at(-1).reduce((x, y) => x + (y ?? 0), 0), 0); assert.ok(Math.abs(sum - tot) / tot < 0.02, `provincias ${sum} vs ${tot}`);
});
test("reloj: nacimientos y defunciones mensuales, España ~300-400 mil al año, provincias suman España", () => {
  const s = (a) => a.slice(-12).reduce((x, y) => x + y, 0); const b = s(R.b["00"]), d = s(R.d["00"]);
  assert.ok(b > 250000 && b < 420000, `nac ${b}`); assert.ok(d > 380000 && d < 520000, `def ${d}`);
  const pb = Object.entries(R.b).filter(([c]) => c !== "00").reduce((a, [, v]) => a + s(v), 0); assert.ok(Math.abs(pb - b) / b < 0.03, `prov ${pb}`);
});
test("puntos: >99 % de los municipios con coordenadas dentro del lienzo del mapa", () => {
  const n = Object.keys(V.munis).length, m = Object.keys(P.pts).length; assert.ok(m / n > 0.99, `${m}/${n}`);
  for (const [, [x, y]] of Object.entries(P.pts)) { assert.ok(x > -5 && x < G.w + 5 && y > -5 && y < G.h + 5, `${x},${y}`); }
  const [mx, my] = P.pts["28079"]; assert.ok(mx > 380 && mx < 450 && my > 280 && my < 360, "Madrid en el centro");
});
test("parsers rechazan respuestas incompletas", () => { assert.throws(() => parseEpa([])); assert.throws(() => parseMonthly([])); assert.throws(() => parseWikidataCsv("ine,coord\n")); assert.equal(typeof makeProjector({ minx: 0, miny: 0, sc: 1 }), "function"); });
console.log(`${ok} pruebas superadas`);
