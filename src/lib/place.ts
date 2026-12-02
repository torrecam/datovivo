/** «Mi sitio»: el municipio elegido se recuerda solo en el navegador (localStorage), nunca en el servidor. */
export type Place = { m: string; n: string; p: string };
const KEY = "dv-sitio";
export const PLACE_EVENT = "dv-sitio";

/** «Logroño» → «logrono»; «Donostia/San Sebastián» → «donostia-san-sebastian». */
export function slugify(name: string) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ñ/g, "n").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "municipio";
}
export const muniHref = (m: string, n: string) => `/municipio/${m}-${slugify(n)}`;

export function getPlace(): Place | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (v && /^\d{5}$/.test(v.m) && /^\d{2}$/.test(v.p) && typeof v.n === "string" && v.n.length <= 80 && v.m.startsWith(v.p)) return { m: v.m, n: v.n, p: v.p };
  } catch { /* sin acceso a localStorage */ }
  return null;
}
export function setPlace(pl: Place) {
  if (!/^\d{5}$/.test(pl.m) || !pl.m.startsWith(pl.p)) return;
  try { localStorage.setItem(KEY, JSON.stringify({ m: pl.m, n: pl.n.slice(0, 80), p: pl.p })); window.dispatchEvent(new Event(PLACE_EVENT)); } catch { /* modo privado */ }
}
export function clearPlace() { try { localStorage.removeItem(KEY); window.dispatchEvent(new Event(PLACE_EVENT)); } catch { /* */ } }
