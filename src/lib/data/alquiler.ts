import "server-only";
import { findMunicipio, provinciaNames, TABLES } from "../catalog";
import { getSeries, getTableInfo, type Point } from "../ine";

export type RentRow = { year: number; renta: number | null; alquiler: number | null; rentaIdx: number | null; alquilerIdx: number | null };

function growth(a: number, b: number) {
  return (b / a - 1) * 100;
}

export async function getRentData(muniCode: string) {
  const muni = findMunicipio(muniCode);
  const [ipva, renta, vte, tIpva, tVte, tAdrh] = await Promise.all([
    getSeries(muni.ipva, { from: "20100101" }),
    muni.adrh ? getSeries(muni.adrh, { from: "20100101" }) : Promise.resolve(null),
    muni.vte ? getSeries(muni.vte, { from: "20200101" }) : Promise.resolve(null),
    getTableInfo(TABLES.alquilerMunicipios),
    getTableInfo(TABLES.viviendasTuristicas),
    muni.adrhTable ? getTableInfo(muni.adrhTable, "ADRH") : Promise.resolve(null),
  ]);

  const byYear = (pts: Point[] | undefined) => new Map((pts ?? []).map((p) => [p.year, p.value]));
  const rMap = byYear(renta?.points);
  const aMap = byYear(ipva.points);
  const years = [...new Set([...rMap.keys(), ...aMap.keys()])].sort();
  const common = years.filter((y) => rMap.has(y) && aMap.has(y));
  const base = common[0];

  const rows: RentRow[] = years.map((y) => ({
    year: y,
    renta: rMap.get(y) ?? null,
    alquiler: aMap.get(y) ?? null,
    rentaIdx: base && rMap.has(y) ? (rMap.get(y)! / rMap.get(base)!) * 100 : null,
    alquilerIdx: base && aMap.has(y) ? (aMap.get(y)! / aMap.get(base)!) * 100 : null,
  }));

  const last = common.at(-1);
  // Ventana de referencia: últimos 2 años comunes (p. ej. 2022-2024) y periodo completo
  const windowStart = common.length >= 3 ? common[common.length - 3] : common[0];
  const win = last && windowStart && last !== windowStart
    ? {
        from: windowStart, to: last,
        renta: growth(rMap.get(windowStart)!, rMap.get(last)!),
        alquiler: growth(aMap.get(windowStart)!, aMap.get(last)!),
      }
    : null;
  const full = last && base && last !== base
    ? { from: base, to: last, renta: growth(rMap.get(base)!, rMap.get(last)!), alquiler: growth(aMap.get(base)!, aMap.get(last)!) }
    : null;

  const vteLatest = vte?.points.at(-1) ?? null;
  const vteFirst = vte?.points[0] ?? null;

  // Indicador de tensión (0-100): brecha alquiler-renta en la ventana reciente + peso de la vivienda turística.
  let tension: { score: number; level: "baja" | "moderada" | "alta" | "muy alta"; gap: number } | null = null;
  if (win) {
    const gap = win.alquiler - win.renta; // puntos porcentuales
    const gapScore = Math.max(0, Math.min(70, 35 + gap * 3.5));
    const vutScore = vteLatest ? Math.max(0, Math.min(30, vteLatest.value * 6)) : 0;
    const score = Math.round(gapScore + vutScore);
    const level = score < 30 ? "baja" : score < 50 ? "moderada" : score < 70 ? "alta" : "muy alta";
    tension = { score, level, gap };
  }

  return {
    muni: { ...muni, provName: provinciaNames[muni.prov] ?? muni.prov },
    rows,
    window: win,
    full,
    vte: vte?.points ?? [],
    vteLatest,
    vteFirst,
    tension,
    tables: [tIpva, tAdrh, tVte].filter(Boolean) as NonNullable<typeof tAdrh>[],
  };
}
