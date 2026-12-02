import { catalog, PUBLICATIONS, TABLES } from "./catalog";

/** Series a las que se puede suscribir una alerta o un feed RSS. */
export type AlertableSeries = {
  id: string; // p. ej. "paro-17"
  cod: string; // código de serie del INE
  title: string;
  shortTitle: string;
  unit: string;
  tableId: number;
  publicationId: number;
  path: string; // vista relacionada en la web
};

const KINDS = [
  { key: "paro", field: "paro", label: "Tasa de paro (EPA)", unit: "%", table: TABLES.paroEpa, pub: PUBLICATIONS.epa, path: "/explorar/comunidades" },
  { key: "ipc", field: "ipc", label: "IPC, variación anual", unit: "%", table: TABLES.ipcCcaa, pub: PUBLICATIONS.ipc, path: "/explorar/comunidades" },
  { key: "poblacion", field: "poblacion", label: "Población residente", unit: "personas", table: TABLES.poblacion, pub: PUBLICATIONS.poblacion, path: "/explorar/comunidades" },
] as const;

export const ALERTABLE: AlertableSeries[] = catalog.ccaa.flatMap((c) =>
  KINDS.map((k) => ({
    id: `${k.key}-${c.code}`,
    cod: c[k.field],
    title: `${k.label} · ${c.name}`,
    shortTitle: k.label,
    unit: k.unit,
    tableId: k.table,
    publicationId: k.pub,
    path: `${k.path}?ccaa=${c.code}`,
  })),
);

export function findAlertable(id: string) {
  return ALERTABLE.find((s) => s.id === id) ?? null;
}
