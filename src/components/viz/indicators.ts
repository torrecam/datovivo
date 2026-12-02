import type { Indicator, ProvincialData } from "@/lib/viz/data";
import { f0, f1 } from "./fmt";

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function ramp(stops: string[], t: number) {
  t = Math.max(0, Math.min(1, t));
  const n = stops.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i;
  const a = hex(stops[i]), b = hex(stops[i + 1]);
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",")})`;
}
const AGE = ["#5eead4", "#38bdf8", "#8b5cf6", "#be185d", "#7f1d1d"];

export type IndKey = "pop" | "edad" | "enve" | "esp" | "paro";
export type IndDef = {
  key: IndKey; name: string; unit: string; desc: string; fmt: (v: number) => string;
  /** valor mostrado (en población: índice 1971 = 100) */
  val: (ind: Indicator, code: string, i: number) => number | null;
  color: (v: number) => string; scale: [string, string][]; bar: { min: number; max: number }; log?: boolean;
};

const raw = (ind: Indicator, c: string, i: number) => ind.values[c]?.[i] ?? null;

export const INDICATORS: IndDef[] = [
  {
    key: "pop", name: "Habitantes", unit: "índice, 1971 = 100", fmt: (v) => f0(v), log: true,
    val: (ind, c, i) => { const b = raw(ind, c, 0), v = raw(ind, c, i); return b && v ? (v / b) * 100 : null; },
    color: (v) => v < 100 ? ramp(["#e9e3d3", "#fdba74", "#c2410c", "#7c2d12"], (100 - v) / 45) : ramp(["#e0f2ef", "#5eead4", "#0f766e", "#134e4a"], Math.log2(v / 100) / 1.4),
    scale: [["< 60", "#7c2d12"], ["100", "#e9e3d3"], ["> 260", "#134e4a"]], bar: { min: 55, max: 265 },
    desc: "Población de cada provincia respecto a 1971 (= 100). En naranja, las que hoy tienen menos habitantes que entonces.",
  },
  {
    key: "edad", name: "Edad media", unit: "años", fmt: (v) => f1(v), val: raw,
    color: (v) => ramp(AGE, (v - 30) / 22), scale: [["30", AGE[0]], ["41", AGE[2]], ["52", AGE[4]]], bar: { min: 30, max: 52 },
    desc: "Edad media de la población a 1 de enero. Cuanto más oscuro, más envejecida.",
  },
  {
    key: "enve", name: "Envejecimiento", unit: "mayores de 64 por cada 100 menores de 16", fmt: (v) => f0(v), val: raw, log: true,
    color: (v) => ramp(AGE, Math.log2(v / 20) / Math.log2(350 / 20)), scale: [["20", AGE[0]], ["85", AGE[2]], ["350", AGE[4]]], bar: { min: 20, max: 350 },
    desc: "Índice de envejecimiento del INE: personas de 65 años o más por cada 100 menores de 16.",
  },
  {
    key: "esp", name: "Esperanza de vida", unit: "años al nacer", fmt: (v) => f1(v), val: raw,
    color: (v) => ramp(["#7c2d12", "#f59e0b", "#99f6e4", "#14b8a6"], (v - 70) / 16), scale: [["70", "#7c2d12"], ["78", "#99f6e4"], ["86", "#14b8a6"]], bar: { min: 70, max: 86 },
    desc: "Años que se espera que viva de media una persona al nacer, ambos sexos (Indicadores Demográficos Básicos).",
  },
  {
    key: "paro", name: "Tasa de paro", unit: "% de la población activa", fmt: (v) => `${f1(v)} %`, val: raw,
    color: (v) => ramp(["#5eead4", "#fde68a", "#f97316", "#9a3412"], (v - 3) / 29), scale: [["3 %", "#5eead4"], ["15 %", "#f97316"], ["32 %", "#9a3412"]], bar: { min: 0, max: 35 },
    desc: "Encuesta de Población Activa, trimestral, ambos sexos. En provincias pequeñas la muestra es reducida y el dato oscila más.",
  },
];

/** «Rioja, La» → «La Rioja»; los nombres bilingües se dejan como los publica el INE. */
export const fixName = (n: string) => n.replace(/^(.+), (La|El|Las|Los|A|O|Illes)$/, "$2 $1");
export const nameMap = (d: ProvincialData) => Object.fromEntries(d.provinces.map((p) => [p.code, fixName(p.name)])) as Record<string, string>;
