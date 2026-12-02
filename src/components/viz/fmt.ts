const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" } as Intl.NumberFormatOptions);
const n1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" } as Intl.NumberFormatOptions);
export const f0 = (v: number) => n0.format(v);
export const f1 = (v: number) => n1.format(v);
export const fM = (v: number) => `${n1.format(v / 1e6)} M`;
export const fEur = (v: number) => `${n0.format(v)} €`;
