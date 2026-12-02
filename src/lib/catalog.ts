import catalogJson from "@/data/catalog.json";

export type Ccaa = { code: string; name: string; paro: string; ipc: string; poblacion: string };
export type Provincia = { code: string; name: string; tv: string };
export type Grupo = { code: string; name: string };
export type Municipio = {
  code: string; name: string; prov: string; ipva: string;
  adrh: string | null; adrhTable: number | null; vte: string | null;
};

type Catalog = {
  generatedAt: string;
  ccaa: Ccaa[];
  provincias: Provincia[];
  grupos: Grupo[];
  adrhTables: Record<string, number>;
  municipios: Municipio[];
};

export const catalog = catalogJson as Catalog;

export const TABLES = {
  ipcProvincias: 76141,
  ipcPonderaciones: 76166,
  ipcCcaa: 76140,
  paroEpa: 14506,
  poblacion: 56940,
  alquilerMunicipios: 59060,
  viviendasTuristicas: 39366,
} as const;

/** Publicaciones del calendario del INE (PUBLICACIONFECHA_PUBLICACION). */
export const PUBLICATIONS = {
  ipc: 8,
  epa: 330,
  poblacion: 610,
  alquiler: 580,
  adrh: 507,
  vte: 556,
} as const;

export const DEFAULT_CCAA = "17"; // La Rioja
export const DEFAULT_PROV = "26"; // La Rioja
export const DEFAULT_MUNI = "26089"; // Logroño

export const provinciaNames: Record<string, string> = Object.fromEntries(
  catalog.provincias.map((p) => [p.code, p.name]),
);

export function findCcaa(code?: string | null) {
  return catalog.ccaa.find((c) => c.code === code) ?? catalog.ccaa.find((c) => c.code === DEFAULT_CCAA)!;
}
export function findProvincia(code?: string | null) {
  return catalog.provincias.find((p) => p.code === code) ?? catalog.provincias.find((p) => p.code === DEFAULT_PROV)!;
}
export function findMunicipio(code?: string | null) {
  return catalog.municipios.find((m) => m.code === code) ?? catalog.municipios.find((m) => m.code === DEFAULT_MUNI)!;
}

/** Nombres cortos de los grupos ECOICOP v2 para la interfaz. */
export const GRUPO_CORTO: Record<string, string> = {
  "01": "Alimentación y bebidas sin alcohol",
  "02": "Alcohol y tabaco",
  "03": "Ropa y calzado",
  "04": "Vivienda y suministros",
  "05": "Muebles y hogar",
  "06": "Sanidad",
  "07": "Transporte",
  "08": "Información y comunicaciones",
  "09": "Ocio, deporte y cultura",
  "10": "Enseñanza",
  "11": "Restaurantes y alojamiento",
  "12": "Seguros y servicios financieros",
  "13": "Cuidado personal y otros",
};
