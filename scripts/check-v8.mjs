// Comprueba las instantáneas v8 y el cálculo del calendario (sin red). Uso: npm run test:v8
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { dailyIndex, parseCdmge, ineDay, isCod } from "../src/lib/cruces/v8.mjs";

const load = (n) => JSON.parse(readFileSync(new URL(`../src/data/cruces/${n}.json`, import.meta.url), "utf8"));
const g = load("gasto"), t = load("turismo"), v = load("vaciado");
let ok = 0; const test = (name, f) => { f(); ok++; console.log("✓", name); };

test("gasto: CDMGE diario continuo desde 2019 y 17+ comunidades", () => {
  assert.ok(g.cdmge.start <= "2020-01-01" && g.cdmge.cum.length > 2000);
  assert.ok(Object.keys(g.ccaa).length >= 17 && g.ccaa["17"].n.includes("Rioja"));
  assert.ok(Object.keys(g.icmEs).length > 200);
});
test("gasto: índice diario con media anual 100 y Navidad/Black Friday en el podio", () => {
  const d = dailyIndex(g.cdmge, g.icmEs); const y = d.filter((x) => x[0].startsWith("2024") && x[1] != null);
  const mean = y.reduce((s, x) => s + x[1], 0) / y.length; assert.ok(Math.abs(mean - 100) < 0.5, `media ${mean}`);
  const top = [...y].filter((x) => !x[2]).sort((a, b) => b[1] - a[1]).slice(0, 5).map((x) => x[0]);
  assert.ok(top.some((k) => k.startsWith("2024-12-2")), "falta Navidad"); assert.ok(top.includes("2024-11-29"), "falta Black Friday 2024");
  assert.ok(d.find((x) => x[0] === "2024-12-25")[1] < 30, "Navidad (cerrado) debe ser un valle");
});
test("gasto: fechas del INE en hora de Madrid", () => {
  assert.equal(ineDay("2026-05-01T00:00:00.000+02:00"), "2026-05-01");
  assert.equal(parseCdmge({ Data: Array.from({ length: 400 }, (_, i) => ({ Fecha: new Date(Date.UTC(2024, 0, 1 + i) - 3600e3).toISOString().replace("Z", "+00:00").replace(/T23/, "T23"), Valor: 1 })) }).cum.length, 400);
});
test("turismo: semestres desde 2020-08 y Logroño con serie", () => {
  assert.equal(t.periods[0], "2020-08"); assert.ok(Object.keys(t.munis).length > 7000);
  const l = t.munis["26089"]; assert.ok(isCod(l[0]) && l[1].every((x) => x > 100) && l[2].every((x) => x > 0 && x < 5));
});
test("vaciado: padrón 1996-… para todos los municipios y DIRCE 2012-…", () => {
  assert.equal(v.years[0], 1996); assert.ok(!v.years.includes(1997)); assert.ok(Object.keys(v.munis).length > 8000);
  const l = v.munis["26089"]; assert.ok(isCod(l[0]) && isCod(l[1])); assert.equal(l[2][0], 123841); assert.equal(v.dirYears[0], 2012); assert.ok(l[3].every((x) => x > 9000));
});
test("lista blanca: solo códigos de serie con formato INE", () => {
  assert.ok(!isCod("../x") && !isCod("DPOP1?nult=1") && isCod("DPOP12457"));
});
console.log(`${ok} pruebas superadas`);
