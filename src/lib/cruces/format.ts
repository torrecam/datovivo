const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** "2026-11" → "noviembre de 2026" */
export const monthLabel = (k: string) => `${MESES[Number(k.slice(5, 7)) - 1]} de ${k.slice(0, 4)}`;
/** "2026-11" → "nov. 2026" */
export const monthShort = (k: string) => `${MESES[Number(k.slice(5, 7)) - 1].slice(0, 3)} ${k.slice(2, 4)}`;
