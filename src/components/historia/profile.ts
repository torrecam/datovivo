/** Perfil de «Tu historia»: vive en memoria y, solo si el usuario lo acepta, en localStorage. Nunca se envía al servidor. */
export type Vivienda = "alquiler" | "propiedad" | "otra";
export type Situacion = "trabajo" | "estudio" | "jubilado" | "otra";
export type Profile = { m: string; n: string; by: number | null; viv: Vivienda | null; rent: number | null; sit: Situacion | null; kids: boolean | null; remember: boolean };
export const EMPTY: Profile = { m: "", n: "", by: null, viv: null, rent: null, sit: null, kids: null, remember: false };
const KEY = "pw-perfil";
export const thisYear = () => new Date().getFullYear();

export function loadProfile(): Profile | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!v || !/^\d{5}$/.test(v.m) || typeof v.n !== "string") return null;
    const by = Number.isInteger(v.by) && v.by >= 1920 && v.by <= thisYear() ? v.by : null;
    const rent = typeof v.rent === "number" && v.rent > 0 && v.rent < 20000 ? v.rent : null;
    return { m: v.m, n: v.n.slice(0, 80), by, viv: ["alquiler", "propiedad", "otra"].includes(v.viv) ? v.viv : null, rent, sit: ["trabajo", "estudio", "jubilado", "otra"].includes(v.sit) ? v.sit : null, kids: typeof v.kids === "boolean" ? v.kids : null, remember: true };
  } catch { return null; }
}
export function saveProfile(p: Profile) {
  try { if (p.remember) localStorage.setItem(KEY, JSON.stringify({ ...p, remember: undefined })); else localStorage.removeItem(KEY); } catch { /* modo privado */ }
}
export function forgetProfile() { try { localStorage.removeItem(KEY); } catch { /* */ } }
