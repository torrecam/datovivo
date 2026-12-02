import "server-only";
import { getRadar } from "./data";
import { provinciaNames } from "@/lib/catalog";

export const normName = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim();
let index: { code: string; name: string; prov: string; n: string; pop: number }[] | null = null;
function idx() {
  if (!index) index = Object.entries(getRadar().munis).map(([code, r]) => ({ code, name: r[0], prov: provinciaNames[r[1]] ?? r[1], n: normName(r[0]), pop: r[2] ?? 0 }));
  return index;
}
/** Búsqueda de municipios por nombre (sin tildes); primero los que empiezan por el texto, luego por población. */
export function searchMunicipios(q: string, limit = 12) {
  const n = normName(q); if (n.length < 2) return [];
  const all = idx();
  const starts = all.filter((m) => m.n.startsWith(n) || m.n.split(" ").some((w) => w.startsWith(n)));
  const rest = starts.length >= limit ? [] : all.filter((m) => !starts.includes(m) && m.n.includes(n));
  return [...starts.sort((a, b) => b.pop - a.pop), ...rest.sort((a, b) => b.pop - a.pop)].slice(0, limit).map(({ code, name, prov }) => ({ code, name, prov }));
}
