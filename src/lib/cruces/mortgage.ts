/** Cuota mensual de un préstamo francés. `ratePct` es el tipo anual en %, `years` el plazo. */
export function cuota(principal: number, ratePct: number, years: number) {
  const n = Math.round(years * 12); const r = ratePct / 100 / 12;
  if (principal <= 0 || n <= 0) return 0;
  return r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
}
export type Supuestos = { entrada: number; plazo: number; diferencial: number; euribor: number; gastos: number };
export const SUPUESTOS_BASE: Omit<Supuestos, "euribor"> = { entrada: 20, plazo: 25, diferencial: 0.8, gastos: 10 };
/** Lee y acota supuestos desde la URL (lista blanca de claves y rangos). */
export function supuestosDesdeUrl(q: URLSearchParams, base: Supuestos): Supuestos {
  const n = (k: string, min: number, max: number, d: number) => { const v = Number(q.get(k)); return q.has(k) && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
  return { entrada: n("ent", 0, 80, base.entrada), plazo: n("pla", 5, 40, base.plazo), diferencial: n("dif", 0, 5, base.diferencial), euribor: n("eur", -1, 10, base.euribor), gastos: n("gas", 0, 20, base.gastos) };
}
