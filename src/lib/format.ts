const nf1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 });

export const fmt1 = (n: number) => nf1.format(n);
export const fmt2 = (n: number) => nf2.format(n);
export const fmtInt = (n: number) => nf0.format(n);
export const fmtPct = (n: number, d = 1) => `${d === 2 ? nf2.format(n) : nf1.format(n)} %`;
export const fmtSigned = (n: number, d = 1) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${(d === 2 ? nf2 : nf1).format(Math.abs(n))}`;
export const fmtEur = (n: number) => `${nf0.format(n)} €`;

export function fmtValue(v: number, unit: string) {
  if (unit === "%") return fmtPct(v, 2);
  if (unit === "personas") return `${fmtInt(v)} personas`;
  return `${nf2.format(v)} ${unit}`;
}

export function fmtDateTimeMadrid(iso: string | null) {
  if (!iso) return "fecha no disponible";
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso)) + " (hora peninsular)";
}

export function fmtDateMadrid(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

/** Fecha AAAA-MM-DD en Madrid. */
export function madridDay(d: Date | string = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d));
}
