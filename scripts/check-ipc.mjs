// Verifica el cálculo de "mi inflación personal" con pesos oficiales contra el IPC publicado.
// Uso: npm run test:ipc [-- 26]   (código de provincia; por defecto 26 = La Rioja)
import catalog from "../src/data/catalog.json" with { type: "json" };

const BASE = "https://servicios.ine.es/wstempus/js/ES";
const code = process.argv[2] ?? "26";
const prov = catalog.provincias.find((p) => p.code === code);
const get = async (p) => (await fetch(`${BASE}/${p}`)).json();
const meta = (s) => Object.fromEntries(s.MetaData.map((m) => [m.T3_Variable, m]));

const [rates, weights] = await Promise.all([
  get(`DATOS_TABLA/76141?nult=3&tip=AM&tv=${prov.tv}&tv=3:74`),
  get(`DATOS_TABLA/76166?nult=1&tip=AM&tv=${prov.tv}`),
]);
const per = (d) => `${d.Anyo}-${d.T3_Periodo}`;
const R = {};
for (const s of rates) R[meta(s)["Grupos ECOICOP"].Codigo] = Object.fromEntries(s.Data.filter((d) => d.Valor !== null).map((d) => [per(d), d.Valor]));
const W = {};
for (const s of weights) W[meta(s)["Grupos ECOICOP"].Codigo] = s.Data.find((d) => d.Valor !== null)?.Valor;
const periods = Object.keys(R["00"]).sort().reverse();
const period = periods.find((p) => catalog.grupos.every((g) => R[g.code]?.[p] !== undefined));
let sw = 0, sum = 0;
for (const g of catalog.grupos) { sw += W[g.code]; sum += W[g.code] * R[g.code][period]; }
const calc = sum / sw;
const published = R["00"][period];
console.log(`${prov.name} ${period}: calculado ${calc.toFixed(3)} % · publicado ${published} % · diferencia ${(calc - published).toFixed(3)} p.p.`);
if (Math.abs(Math.round(calc * 10) / 10 - published) > 0.15) { console.error("Desviación mayor de lo esperado"); process.exit(1); }
