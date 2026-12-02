/** Cálculo de "mi inflación personal": media ponderada de las tasas anuales por grupo ECOICOP. */
export type GroupRate = { code: string; name: string; rate: number; officialWeight: number };

export function weightedInflation(groups: GroupRate[], weights: Record<string, number>) {
  let sumW = 0;
  let sum = 0;
  const contributions: { code: string; weight: number; share: number; contribution: number }[] = [];
  for (const g of groups) {
    const w = Math.max(0, weights[g.code] ?? 0);
    sumW += w;
    sum += w * g.rate;
  }
  for (const g of groups) {
    const w = Math.max(0, weights[g.code] ?? 0);
    const share = sumW > 0 ? w / sumW : 0;
    contributions.push({ code: g.code, weight: w, share, contribution: share * g.rate });
  }
  return { rate: sumW > 0 ? sum / sumW : 0, totalWeight: sumW, contributions };
}
