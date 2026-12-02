import type { ProvincialData } from "./data";

export type FmtKind = "int" | "dec1" | "pct" | "signedPct";
export type FaceMetric = { k: string; u: string; better: "high" | "low" | null; lab: string; log?: boolean; fmt: FmtKind; values: Record<string, number | null> };
export type FaceData = {
  provinces: { code: string; name: string }[];
  metrics: FaceMetric[];
  pop: { labels: string[]; values: Record<string, (number | null)[]> };
};

type K = Exclude<keyof ProvincialData, "provinces">;

/** Reduce los datos provinciales a lo que necesita «Cara a cara»: el último valor de cada indicador y la serie de población. */
export function compactFaceOff(d: ProvincialData, names: Record<string, string>): FaceData {
  const codes = d.provinces.map((p) => p.code).filter((c) => c !== "00");
  const last = (k: K, c: string) => { const v = d[k].values[c] ?? []; for (let i = v.length - 1; i >= 0; i--) if (v[i] != null) return v[i]; return null; };
  const lab = (k: K) => d[k].labels[d[k].labels.length - 1];
  const popAt = (c: string, y: string) => { const i = d.pop.labels.indexOf(y); return i < 0 ? null : d.pop.values[c]?.[i] ?? null; };
  const pl = lab("pop");
  const map = (f: (c: string) => number | null) => Object.fromEntries(codes.map((c) => [c, f(c)]));
  const r = (v: number | null, n = 2) => (v == null ? null : Math.round(v * 10 ** n) / 10 ** n);
  return {
    provinces: codes.map((c) => ({ code: c, name: names[c] })),
    metrics: [
      { k: "Habitantes", u: `personas a 1 de enero de ${pl}`, better: null, lab: "", log: true, fmt: "int", values: map((c) => last("pop", c)) },
      { k: "Crecimiento desde 2000", u: `variación de la población, 2000 → ${pl}`, better: "high", lab: "crece más", fmt: "signedPct",
        values: map((c) => { const x = popAt(c, "2000"), y = popAt(c, pl); return x && y ? r((y / x - 1) * 100) : null; }) },
      { k: "Edad media", u: `años, ${lab("edad")}`, better: "low", lab: "más joven", fmt: "dec1", values: map((c) => last("edad", c)) },
      { k: "Envejecimiento", u: `mayores de 64 por cada 100 menores de 16, ${lab("enve")}`, better: "low", lab: "menos envejecida", fmt: "int", values: map((c) => last("enve", c)) },
      { k: "Esperanza de vida", u: `años al nacer, ${lab("esp")}`, better: "high", lab: "vive más", fmt: "dec1", values: map((c) => last("esp", c)) },
      { k: "Tasa de paro", u: `% de la población activa (EPA), ${lab("paro")}`, better: "low", lab: "menos paro", fmt: "pct", values: map((c) => last("paro", c)) },
    ],
    pop: { labels: d.pop.labels, values: Object.fromEntries(codes.map((c) => [c, d.pop.values[c] ?? []])) },
  };
}
