import "server-only";
import { findCcaa, TABLES } from "../catalog";
import { getSeries, getTableInfo, type Point } from "../ine";

export type CompareRow = { period: string; label: string; region: number | null; spain: number | null };

function merge(a: Point[], b: Point[]): CompareRow[] {
  const m = new Map<string, CompareRow>();
  for (const p of a) m.set(p.period, { period: p.period, label: p.label, region: p.value, spain: null });
  for (const p of b) {
    const r = m.get(p.period) ?? { period: p.period, label: p.label, region: null, spain: null };
    r.spain = p.value;
    m.set(p.period, r);
  }
  return [...m.values()].sort((x, y) => (x.period < y.period ? -1 : 1));
}

export async function getPanelData(ccaaCode: string) {
  const ccaa = findCcaa(ccaaCode);
  const es = findCcaa("00");
  const from = "20150101";
  const [paro, paroEs, ipc, ipcEs, pob, pobEs, tParo, tIpc, tPob] = await Promise.all([
    getSeries(ccaa.paro, { from }),
    getSeries(es.paro, { from }),
    getSeries(ccaa.ipc, { from }),
    getSeries(es.ipc, { from }),
    getSeries(ccaa.poblacion, { from }),
    getSeries(es.poblacion, { from }),
    getTableInfo(TABLES.paroEpa),
    getTableInfo(TABLES.ipcCcaa),
    getTableInfo(TABLES.poblacion),
  ]);

  // Población: índice base 100 en el primer periodo para comparar con España
  const idx = (pts: Point[]) => pts.map((p) => ({ ...p, value: (p.value / pts[0].value) * 100 }));
  return {
    ccaa,
    isSpain: ccaa.code === "00",
    paro: { rows: merge(paro.points, paroEs.points), latest: paro.points.at(-1)!, latestEs: paroEs.points.at(-1)!, first: paro.points[0], table: tParo },
    ipc: { rows: merge(ipc.points, ipcEs.points), latest: ipc.points.at(-1)!, latestEs: ipcEs.points.at(-1)!, table: tIpc,
      max: ipc.points.reduce((a, b) => (b.value > a.value ? b : a), ipc.points[0]) },
    poblacion: {
      rows: merge(idx(pob.points), idx(pobEs.points)),
      abs: pob.points,
      latest: pob.points.at(-1)!,
      first: pob.points[0],
      table: tPob,
    },
  };
}
