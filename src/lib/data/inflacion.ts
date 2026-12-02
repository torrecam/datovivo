import "server-only";
import { catalog, findProvincia, GRUPO_CORTO, TABLES } from "../catalog";
import { getTable, getTableInfo, metaOf, periodOf, type IneSeries } from "../ine";
import type { GroupRate } from "../inflation";

const VAR_ANUAL = "3:74"; // Índices y Tasas = Variación anual

function geoTv(provCode: string) {
  return findProvincia(provCode).tv;
}

type ByPeriod = Map<string, { label: string; longLabel: string; value: number; date: string }>;

function groupSeries(series: IneSeries[]) {
  const out = new Map<string, ByPeriod>();
  for (const s of series) {
    const g = metaOf(s)["Grupos ECOICOP"]?.Codigo;
    if (!g) continue;
    const m: ByPeriod = new Map();
    for (const p of s.Data ?? []) {
      if (p.Valor === null || p.Valor === undefined) continue;
      const { period, label, longLabel } = periodOf(p);
      m.set(period, { label, longLabel, value: p.Valor, date: p.Fecha });
    }
    out.set(g, m);
  }
  return out;
}

export async function getInflationData(provCode: string) {
  const prov = findProvincia(provCode);
  const [rates, weights, nat, t1, t2] = await Promise.all([
    getTable(TABLES.ipcProvincias, { nult: 3, tv: [geoTv(prov.code), VAR_ANUAL] }),
    getTable(TABLES.ipcPonderaciones, { nult: 1, tv: [geoTv(prov.code)] }),
    prov.code === "00" ? Promise.resolve(null) : getTable(TABLES.ipcProvincias, { nult: 3, tv: [geoTv("00"), VAR_ANUAL] }),
    getTableInfo(TABLES.ipcProvincias),
    getTableInfo(TABLES.ipcPonderaciones),
  ]);

  const byGroup = groupSeries(rates);
  const general = byGroup.get("00");
  // Último periodo en el que TODOS los grupos tienen valor (el más reciente puede ser solo un avance o estar vacío)
  const periods = [...(general?.keys() ?? [])].sort().reverse();
  const period = periods.find((p) => catalog.grupos.every((g) => byGroup.get(g.code)?.has(p)));
  if (!period || !general) throw new Error("No hay datos completos de IPC por grupos para esta provincia.");

  const weightBy: Record<string, number> = {};
  let weightYear: number | null = null;
  for (const s of weights) {
    const g = metaOf(s)["Grupos ECOICOP"]?.Codigo;
    const last = (s.Data ?? []).filter((d) => d.Valor !== null).sort((a, b) => (a.Fecha < b.Fecha ? 1 : -1))[0];
    if (g && last) {
      weightBy[g] = last.Valor as number;
      weightYear = last.Anyo;
    }
  }

  const groups: GroupRate[] = catalog.grupos.map((g) => ({
    code: g.code,
    name: GRUPO_CORTO[g.code] ?? g.name,
    rate: byGroup.get(g.code)!.get(period)!.value,
    officialWeight: weightBy[g.code] ?? 0,
  }));

  const natGeneral = nat ? groupSeries(nat).get("00")?.get(period)?.value ?? null : null;

  return {
    prov,
    period,
    periodLabel: general.get(period)!.longLabel,
    published: general.get(period)!.value,
    nationalPublished: prov.code === "00" ? general.get(period)!.value : natGeneral,
    weightYear,
    groups,
    tables: [t1, t2],
  };
}
