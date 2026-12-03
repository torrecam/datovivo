const n0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
/** Intervalo legible: «cada 1 min 37 s», «cada 4 h 16 min». */
export function every(sec: number) {
  if (sec < 90) return `${n0.format(Math.round(sec))} s`;
  if (sec < 5400) { const m = Math.floor(sec / 60), s = Math.round(sec % 60); return s ? `${m} min ${s} s` : `${m} min`; }
  if (sec < 172800) { const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return m ? `${h} h ${m} min` : `${h} h`; }
  return `${n0.format(sec / 86400)} días`;
}
