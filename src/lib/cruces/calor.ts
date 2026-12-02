import "server-only";
import calorSnap from "@/data/cruces/calor.json";
import { getProvAgesSnapshot } from "@/lib/viz/data";

type Cap = { n: string; lat: number; lon: number; d35: number[]; d40: number[]; n20: number[]; elev: number | null };
type CalorSnap = { fetchedAt: string; first: number; last: number; model: string; cap: Record<string, Cap> };
const S = calorSnap as unknown as CalorSnap;
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Resumen por provincia: días de 35 °C en 1961-1990 frente a 1996-2025, noches tropicales, 40 °C y población mayor. */
export function getCalor() {
  const A = getProvAgesSnapshot();
  const n = S.last - S.first + 1; const a0 = 0, a1 = Math.min(30, n), b0 = Math.max(0, n - 30);
  const prov = Object.fromEntries(Object.entries(S.cap).map(([p, c]) => {
    const ag = A.ages[p]; const sum = (a: number[]) => a.reduce((x, y) => x + y, 0); const tot = (from: number) => (ag ? sum(ag.H.slice(from)) + sum(ag.M.slice(from)) : 0);
    const pop = tot(0), p65 = tot(65), p80 = tot(80);
    return [p, {
      cap: c.n, d35a: r1(mean(c.d35.slice(a0, a1))), d35b: r1(mean(c.d35.slice(b0))), n20a: r1(mean(c.n20.slice(a0, a1))), n20b: r1(mean(c.n20.slice(b0))),
      d40b: r1(mean(c.d40.slice(b0))), series: c.d35, pop, pct65: pop ? r1((p65 / pop) * 100) : null, pct80: pop ? r1((p80 / pop) * 100) : null, pop80: p80,
    }];
  })) as Record<string, { cap: string; d35a: number; d35b: number; n20a: number; n20b: number; d40b: number; series: number[]; pop: number; pct65: number | null; pct80: number | null; pop80: number }>;
  return { prov, first: S.first, last: S.last, fetchedAt: S.fetchedAt, model: S.model, agesDate: A.date, agesFetchedAt: A.fetchedAt };
}
export type CalorData = ReturnType<typeof getCalor>;
