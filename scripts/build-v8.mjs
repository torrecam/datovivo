// Instantáneas de respaldo de los cruces v8 (src/data/cruces/{gasto,turismo,vaciado}.json).
// Uso: npm run v8:data            (las tres, ≈3 min; descarga ~200 MB de la API JSON del INE)
//      npm run gasto:data | turismo:data | vaciado:data   (una sola)
// Frecuencia recomendada: mensual (CDMGE e ICM son mensuales; viviendas turísticas, semestral; padrón y DIRCE, anuales).
import { writeFileSync } from "node:fs";
import { URL8, T, CDMGE_COD, ICM_ES_COD, parseCdmge, parseMonthly } from "../src/lib/cruces/v8.mjs";

const UA = { "User-Agent": "DatoVivo/1.0 (proyecto sin fines comerciales)" };
async function get(url, timeoutMs = 300000) {
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(timeoutMs) });
      if (!r.ok) throw new Error(`${r.status}`);
      return await r.json();
    } catch (e) { if (i === 4) throw e; console.warn("reintento", i + 1, url.slice(0, 100), e.message); await new Promise((r) => setTimeout(r, 4000 * (i + 1))); }
  }
}
const out = (name, data) => { const s = JSON.stringify({ fetchedAt: new Date().toISOString(), ...data }); writeFileSync(new URL(`../src/data/cruces/${name}.json`, import.meta.url), s); console.log(name, (s.length / 1e6).toFixed(2), "MB"); };
const muniOf = (s) => s.MetaData?.find((m) => m.T3_Variable === "Municipios");
const per = (x) => `${x.Anyo}-${x.T3_Periodo.slice(1)}`;
const r1 = (v) => Math.round(v * 10) / 10;
const which = new Set(process.argv.slice(2).length ? process.argv.slice(2) : ["gasto", "turismo", "vaciado"]);

if (which.has("gasto")) {
  // 1. Comercio diario (CDMGE, nacional) + ICM nacional y por comunidad (estacionalidad mensual)
  const [cd, icmEs, icm] = await Promise.all([get(URL8.serie(CDMGE_COD, 5000)), get(URL8.serie(ICM_ES_COD, 600)), get(URL8.tabla(T.icmCcaa, "nult=400&tip=AM"))]);
  const ccaa = {};
  for (const s of icm) {
    const ca = s.MetaData.find((m) => m.T3_Variable === "Comunidades y Ciudades Autónomas");
    if (!ca || !s.MetaData.some((m) => m.Id === 404671) || !s.MetaData.some((m) => m.T3_Variable === "Índice y tasas" && m.Id === 83)) continue;
    ccaa[ca.Codigo.padStart(2, "0")] = { n: ca.Nombre, cod: s.COD, m: parseMonthly(s) };
  }
  if (Object.keys(ccaa).length < 17) throw new Error("ICM: faltan comunidades " + Object.keys(ccaa).length);
  out("gasto", { cdmge: parseCdmge(cd), icmEs: parseMonthly(icmEs), ccaa });
}

if (which.has("turismo")) {
  // 2. Viviendas turísticas (nº y % sobre viviendas) por municipio, todos los semestres
  const [vt, pc] = await Promise.all([get(URL8.tabla(T.vt, "nult=40&tip=AM")), get(URL8.tabla(T.vtPct, "nult=40&tip=AM"))]);
  const periods = new Set(); const m = {};
  for (const s of vt) {
    const mu = muniOf(s); if (!mu || !/^\d{5}$/.test(mu.Codigo) || !/Viviendas turísticas\./.test(s.Nombre)) continue;
    const r = (m[mu.Codigo] ??= { n: mu.Nombre }); r.cod = s.COD; r.vt = Object.fromEntries(s.Data.filter((x) => x.Valor != null).map((x) => { periods.add(per(x)); return [per(x), x.Valor]; }));
  }
  for (const s of pc) { const mu = muniOf(s); if (!mu || !m[mu.Codigo]) continue; m[mu.Codigo].pct = Object.fromEntries(s.Data.filter((x) => x.Valor != null).map((x) => [per(x), x.Valor])); }
  const P = [...periods].sort();
  const munis = Object.fromEntries(Object.entries(m).map(([c, r]) => [c, [r.cod, P.map((p) => r.vt?.[p] ?? null), P.map((p) => r.pct?.[p] ?? null)]]));
  if (Object.keys(munis).length < 7000) throw new Error("VT: faltan municipios");
  out("turismo", { periods: P, munis });
}

if (which.has("vaciado")) {
  // 3. Padrón 1996-… (Total, ambos sexos) y DIRCE 2012-… (total, comercio+transporte+hostelería, educación+sanidad)
  const [pad, dir] = await Promise.all([get(URL8.tabla(T.padron, "tv=18:451&nult=60&tip=AM")), get(URL8.tabla(T.dirce, "nult=40&tip=AM"))]);
  const years = new Set(); const m = {};
  for (const s of pad) {
    const mu = muniOf(s); if (!mu || !/^\d{5}$/.test(mu.Codigo) || !s.MetaData.some((x) => x.Nombre === "Total habitantes")) continue;
    const d = Object.fromEntries(s.Data.filter((x) => x.Valor != null).map((x) => { years.add(x.Anyo); return [x.Anyo, Math.round(x.Valor)]; }));
    m[mu.Codigo] = { cod: s.COD, p: d };
  }
  const SEC = { 23092: "t", 23098: "c", 23100: "s" }; const dy = new Set();
  for (const s of dir) {
    const mu = muniOf(s); if (!mu || !m[mu.Codigo]) continue;
    const k = s.MetaData.map((x) => SEC[x.Id]).find(Boolean); if (!k) continue;
    m[mu.Codigo][k] = Object.fromEntries(s.Data.filter((x) => x.Valor != null).map((x) => { dy.add(x.Anyo); return [x.Anyo, Math.round(x.Valor)]; }));
    if (k === "t") m[mu.Codigo].dcod = s.COD;
  }
  const Y = [...years].sort((a, b) => a - b), D = [...dy].sort((a, b) => a - b);
  const arr = (o, ks) => (o ? ks.map((y) => o[y] ?? null) : null);
  const munis = Object.fromEntries(Object.entries(m).map(([c, r]) => [c, [r.cod, r.dcod ?? null, arr(r.p, Y), arr(r.t, D), arr(r.c, D), arr(r.s, D)]]));
  if (Object.keys(munis).length < 8000 || Y[0] > 1996) throw new Error("Padrón: cobertura insuficiente");
  out("vaciado", { years: Y, dirYears: D, munis });
}
void r1;
