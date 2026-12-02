import "server-only";
import { getRadar, getVivienda } from "@/lib/cruces/data";
import { getCarburantes, summarize } from "@/lib/cruces/fuel";
import { getCalor } from "@/lib/cruces/calor";
import { getPanelData } from "@/lib/data/panel";
import { provinciaNames } from "@/lib/catalog";
import { muniHref } from "@/lib/place";
import { fiesta, getGasto } from "@/lib/cruces/v8-data";
import { getMig, migOf } from "@/lib/cruces/v9-data";

/** «Hoy en los datos»: tarjetas de la portada calculadas en el servidor con los últimos datos (nada fijo a mano). */
export type HoyCard = {
  id: string; topic: string; color: string; title: string; value: string; unit?: string; caption: string;
  badge?: { text: string; tone: "up" | "down" | "eq"; good: boolean | null }; viz?: { kind: "line" | "bars"; v: number[] }; href: string; source: string;
};
const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
const n2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const signed = (v: number, f = n1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${f.format(Math.abs(v))}`;

export async function getHoy(): Promise<HoyCard[]> {
  const out: HoyCard[] = [];
  const [carb, panel] = await Promise.all([getCarburantes(), getPanelData("00").catch((e) => { console.error(e); return null; })]);

  // 1 · Carburantes (MITECO, hoy)
  const F = summarize(carb);
  const ranked = Object.entries(F.prov).filter(([, x]) => x.g.med != null).sort((a, b) => a[1].g.med! - b[1].g.med!);
  if (F.es.g.med != null && ranked.length) {
    const lo = ranked[0], hi = ranked[ranked.length - 1];
    out.push({ id: "carb", topic: "Precios", color: "#f59e0b", title: "Llenar 50 L de gasóleo hoy", value: n2.format(F.es.g.med * 50), unit: "€",
      caption: `Mediana de España. De ${n2.format(lo[1].g.med! * 50)} € en ${provinciaNames[lo[0]]} a ${n2.format(hi[1].g.med! * 50)} € en ${provinciaNames[hi[0]]}.`,
      viz: { kind: "bars", v: F.hist.g.slice(F.hist.g.findIndex((x) => x > 0)) }, href: "/municipio?v=deposito", source: `MITECO · ${F.fecha}` });
  }
  if (panel) {
    // 2 · Paro EPA (INE)
    const p = panel.paro; const pts = p.rows.map((r) => r.spain).filter((x): x is number => x != null);
    const prevY = pts.length > 4 ? pts[pts.length - 5] : null;
    out.push({ id: "paro", topic: "Trabajo", color: "#3b82f6", title: "Tasa de paro en España", value: n2.format(p.latest.value), unit: "%",
      caption: `EPA · ${p.latest.label}${p.latest.provisional ? " (provisional)" : ""}`,
      badge: prevY != null ? { text: `${signed(p.latest.value - prevY)} pp en un año`, tone: p.latest.value > prevY ? "up" : p.latest.value < prevY ? "down" : "eq", good: p.latest.value === prevY ? null : p.latest.value < prevY } : undefined,
      viz: { kind: "line", v: pts }, href: "/explorar/comunidades", source: "INE · EPA" });
    // 3 · IPC (INE)
    const i = panel.ipc; const ip = i.rows.map((r) => r.spain).filter((x): x is number => x != null);
    out.push({ id: "ipc", topic: "Precios", color: "#f59e0b", title: "Los precios, en un año", value: n1.format(i.latest.value), unit: "%",
      caption: `IPC general · ${i.latest.label}${i.latest.provisional ? " (avance)" : ""}`,
      badge: ip.length > 1 ? { text: `${signed(i.latest.value - ip[ip.length - 2])} pp en un mes`, tone: i.latest.value > ip[ip.length - 2] ? "up" : i.latest.value < ip[ip.length - 2] ? "down" : "eq", good: i.latest.value === ip[ip.length - 2] ? null : i.latest.value < ip[ip.length - 2] } : undefined,
      viz: { kind: "line", v: ip.slice(-36) }, href: "/municipio?v=inflacion", source: "INE · IPC" });
  }
  // 4 · Calor (Open-Meteo / ERA5)
  const K = getCalor(); const hot = Object.entries(K.prov).sort((a, b) => b[1].d35b - a[1].d35b)[0];
  const capAvg = (key: "d35a" | "d35b") => Object.values(K.prov).reduce((s, x) => s + x[key], 0) / Object.keys(K.prov).length;
  if (hot) out.push({ id: "calor", topic: "Clima", color: "#ef4444", title: `${hot[1].cap}, la capital más calurosa`, value: n1.format(hot[1].d35b), unit: "días ≥35 °C/año",
    caption: `Eran ${n1.format(hot[1].d35a)} en 1961-1990. Media de las 52 capitales: ${n1.format(capAvg("d35a"))} → ${n1.format(capAvg("d35b"))}.`,
    viz: { kind: "bars", v: hot[1].series }, href: `/explorar/calor?p=${hot[0]}`, source: `ERA5 · Open-Meteo · ${K.first}-${K.last}` });
  // 5 · Alquiler (MIVAU + INE)
  const V = getVivienda(); const R = getRadar();
  const eff = V.munis.map((m) => m[3] / (m[8] / 12));
  const big = V.munis.filter((m) => (R.munis[m[0]]?.[2] ?? 0) >= 50000).map((m) => ({ m, e: m[3] / (m[8] / 12) })).sort((a, b) => b.e - a.e)[0];
  if (eff.length) out.push({ id: "alq", topic: "Vivienda", color: "#6366f1", title: "Lo que se lleva el alquiler", value: n1.format(med(eff) * 100), unit: "% del ingreso",
    caption: big ? `Mediana de ${n0.format(eff.length)} municipios. Entre los de 50.000 hab. o más, el máximo: ${big.m[1]} (${n1.format(big.e * 100)} %).` : `Mediana de ${n0.format(eff.length)} municipios.`,
    href: big ? muniHref(big.m[0], big.m[1]) + "/vivienda" : "/municipio?v=alquilar", source: `MIVAU ${V.rentYear} · INE ${V.rentaYear ?? ""}` });
  // 6 · Calendario del gasto (INE, CDMGE): el día del año en que más se vende
  try {
    const g = await getGasto("28");
    const years = [...new Set(g.days.map((d) => d[0].slice(0, 4)))].filter((y) => g.days.filter((d) => d[0].startsWith(y) && d[1] != null).length >= 360);
    const y = years.at(-1);
    if (y) {
      const ds = g.days.filter((d) => d[0].startsWith(y) && d[1] != null && !d[2]); const top = [...ds].sort((a, b) => b[1]! - a[1]!)[0];
      const [, mm, dd] = top[0].split("-").map(Number);
      out.push({ id: "gasto", topic: "Precios", color: "#f59e0b", title: `El día que más se compró en ${y}`, value: `×${n1.format(top[1]! / 100)}`, unit: "un día medio",
        caption: `${fiesta(top[0]) ?? "Día"} (${dd}/${mm}): ventas del comercio minorista de grandes empresas frente al día medio del año.`,
        viz: { kind: "bars", v: ds.filter((d) => d[0] >= `${y}-11-01`).map((d) => d[1]!) }, href: "/municipio?v=gasto", source: "INE · CDMGE (experimental)" });
    }
  } catch (e) { console.error(e); }
  // 7 · Migraciones entre provincias (INE, EMCR): la que más gana y la que más pierde
  try {
    const D = migOf(await getMig(), "28"); const Y = D.years.at(-1)!; const r = Object.entries(Y.net).sort((a, b) => b[1] - a[1]);
    const nets = D.years.map((y) => y.net[r[0][0]] ?? 0);
    out.push({ id: "mig", topic: "Población", color: "#22d3ee", title: `${D.names[r[0][0]]}, la que más gente atrae`, value: `+${n0.format(r[0][1])}`, unit: "personas",
      caption: `Saldo de mudanzas entre provincias en ${Y.y}. La que más pierde: ${D.names[r.at(-1)![0]]} (−${n0.format(Math.abs(r.at(-1)![1]))}).`,
      viz: { kind: "bars", v: nets }, href: `/explorar/migraciones?p=${r[0][0]}`, source: "INE · EMCR" });
  } catch (e) { console.error(e); }
  // 8 · Población (INE)
  if (panel) {
    const pb = panel.poblacion; const ch = (pb.latest.value / pb.first.value - 1) * 100;
    out.push({ id: "pob", topic: "Población", color: "#f43f5e", title: "Vivimos en España", value: n0.format(pb.latest.value), unit: "personas",
      caption: `${pb.latest.label}${pb.latest.provisional ? " (provisional)" : ""}`,
      badge: { text: `${signed(ch)} % desde ${pb.first.label}`, tone: ch > 0 ? "up" : "down", good: null },
      viz: { kind: "line", v: pb.abs.map((x) => x.value) }, href: "/explorar/piramide", source: "INE · ECP" });
  }
  return out;
}
