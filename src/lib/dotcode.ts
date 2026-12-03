/** Codificación compacta del padrón para el mapa de puntos: un carácter ASCII por municipio y año con ln(hab / hab del último año),
 *  sin «"», «\», «&», «<» ni «>» (no se escapan al incrustarse en el HTML). Paso ≈ 3 %, error ≤ ±1,6 %; se satura a ×¼ y ×4. */
export const DOT_ALPHA = Array.from({ length: 92 }, (_, i) => String.fromCharCode(35 + i)).filter((c) => !"&<>\\".includes(c)).join("");
const N = DOT_ALPHA.length, MID = (N - 1) / 2, STEP = (2 * Math.log(4)) / (N - 1);
export const dotEnc = (ratio: number) => DOT_ALPHA[Math.max(0, Math.min(N - 1, Math.round(Math.log(Math.max(1e-6, ratio)) / STEP + MID)))];
export const dotDecTable = () => { const t = new Float32Array(128); for (let i = 0; i < N; i++) t[DOT_ALPHA.charCodeAt(i)] = Math.exp((i - MID) * STEP); return t; };
