import "server-only";

/** Cliente mínimo de la API JSON pública del INE (servicios.ine.es/wstempus). Sin clave. */
export const INE_BASE = "https://servicios.ine.es/wstempus/js/ES";
/** Caché de datos: 6 horas. Las publicaciones del INE salen como mucho una vez al día. */
export const REVALIDATE_SECONDS = 6 * 60 * 60;

export type InePoint = {
  Fecha: string;
  T3_TipoDato?: string;
  T3_Periodo: string;
  Anyo: number;
  Valor: number | null;
  Secreto?: boolean;
};

export type IneMeta = { Id: number; T3_Variable: string; Nombre: string; Codigo: string };

export type IneSeries = {
  COD: string;
  Nombre: string;
  T3_Unidad?: string;
  MetaData?: IneMeta[];
  Data: InePoint[];
};

export type Point = { period: string; label: string; date: string; year: number; value: number; provisional?: boolean };

export class IneError extends Error {}

async function ineFetch<T>(path: string, revalidate = REVALIDATE_SECONDS): Promise<T> {
  const url = `${INE_BASE}/${path}`;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        next: { revalidate },
        signal: AbortSignal.timeout(25_000),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new IneError(`INE respondió ${res.status} para ${path}`);
      const text = await res.text();
      const json = JSON.parse(text);
      if (json && !Array.isArray(json) && typeof json === "object" && "status" in json && !("COD" in json)) {
        throw new IneError(`INE: ${(json as { status: string }).status}`);
      }
      return json as T;
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new IneError(String(lastErr));
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MONTHS_LONG = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** Clave de periodo ordenable y etiqueta legible a partir de un punto del INE. */
export function periodOf(p: InePoint): { period: string; label: string; longLabel: string } {
  const per = p.T3_Periodo?.trim() ?? "";
  const m = per.match(/^M(\d{2})$/);
  if (m) {
    const i = Number(m[1]) - 1;
    return { period: `${p.Anyo}-${m[1]}`, label: `${MONTHS[i]} ${p.Anyo}`, longLabel: `${MONTHS_LONG[i]} de ${p.Anyo}` };
  }
  const t = per.match(/^T(\d)$/);
  if (t) return { period: `${p.Anyo}-T${t[1]}`, label: `${t[1]}T ${p.Anyo}`, longLabel: `${t[1]}.º trimestre de ${p.Anyo}` };
  if (per === "A") return { period: `${p.Anyo}`, label: `${p.Anyo}`, longLabel: `${p.Anyo}` };
  // Población: "1 de enero de", "1 de julio de"... El INE da medianoche en CET/CEST;
  // no usar getMonth() del Date (en UTC adelanta un día atrás).
  const pob = per.match(/^1 de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) de$/);
  if (pob) {
    const i = MONTHS_LONG.indexOf(pob[1]);
    const mm = String(i + 1).padStart(2, "0");
    return { period: `${p.Anyo}-${mm}-01`, label: `1 ${MONTHS[i]} ${p.Anyo}`, longLabel: `1 de ${pob[1]} de ${p.Anyo}` };
  }
  const madrid = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit" }).format(new Date(p.Fecha));
  const [y, mm2] = madrid.split("-");
  const i2 = Number(mm2) - 1;
  return { period: `${y}-${mm2}-01`, label: `1 ${MONTHS[i2]} ${y}`, longLabel: `1 de ${MONTHS_LONG[i2]} de ${y}` };
}

/** Normaliza: ordena por fecha ascendente y descarta periodos sin valor (p. ej. último periodo vacío). */
export function toPoints(data: InePoint[]): Point[] {
  return data
    .filter((p) => p.Valor !== null && p.Valor !== undefined && !p.Secreto)
    .map((p) => {
      const { period, label } = periodOf(p);
      return {
        period,
        label,
        date: p.Fecha,
        year: p.Anyo,
        value: p.Valor as number,
        provisional: p.T3_TipoDato ? !/definitivo/i.test(p.T3_TipoDato) : undefined,
      };
    })
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** Serie completa desde una fecha (formato AAAAMMDD). */
export async function getSeries(cod: string, opts: { from?: string; nult?: number } = {}): Promise<{ cod: string; name: string; unit?: string; points: Point[] }> {
  const q = opts.from ? `date=${opts.from}:` : `nult=${opts.nult ?? 3}`;
  const s = await ineFetch<IneSeries>(`DATOS_SERIE/${encodeURIComponent(cod)}?${q}&tip=A`);
  return { cod: s.COD, name: s.Nombre?.trim(), unit: s.T3_Unidad, points: toPoints(s.Data ?? []) };
}

/** Último valor publicado: pide varios periodos y toma el último con valor (con nult=1 a veces llega vacío). */
export async function getLatest(cod: string) {
  const s = await getSeries(cod, { nult: 3 });
  return { ...s, latest: s.points.at(-1) ?? null };
}

/** Datos de una tabla con filtros tv (p. ej. tv=115:27 para una provincia). */
export async function getTable(tableId: number, opts: { nult?: number; tv?: string[] } = {}): Promise<IneSeries[]> {
  const tv = (opts.tv ?? []).map((t) => `&tv=${t}`).join("");
  return ineFetch<IneSeries[]>(`DATOS_TABLA/${tableId}?nult=${opts.nult ?? 3}&tip=AM${tv}`);
}

export function metaOf(s: IneSeries): Record<string, IneMeta> {
  return Object.fromEntries((s.MetaData ?? []).map((m) => [m.T3_Variable, m]));
}

export type TableInfo = { id: number; name: string; updated: string | null; url: string; publicationId?: number };

const OP_OF_TABLE: Record<number, string> = {
  76141: "IPC", 76166: "IPC", 76140: "IPC", 14506: "EPA", 56940: "ECP", 59060: "IPVA", 39366: "VTE",
};

/** Convierte "Fri Nov 27 09:00:00 CET 2026" en ISO. */
export function parseIneDate(s: string | null | undefined): string | null {
  if (!s) return null;
  const m = s.match(/^\w{3} (\w{3}) (\d{1,2}) (\d{2}):(\d{2}):(\d{2}) (CET|CEST|UTC|GMT) (\d{4})$/);
  if (!m) {
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(m[1]);
  const offset = m[6] === "CEST" ? 2 : m[6] === "CET" ? 1 : 0;
  const d = new Date(Date.UTC(Number(m[7]), mon, Number(m[2]), Number(m[3]) - offset, Number(m[4]), Number(m[5])));
  return d.toISOString();
}

export function tableUrl(id: number) {
  return `https://www.ine.es/jaxiT3/Tabla.htm?t=${id}`;
}

type IneTable = { Id: number; Nombre: string; Ultima_Modificacion?: string; FK_Publicacion?: number };

/** Metadatos de tabla (nombre y fecha de última modificación) vía TABLAS_OPERACION. */
export async function getTableInfo(id: number, op?: string): Promise<TableInfo> {
  const operation = op ?? OP_OF_TABLE[id] ?? "ADRH";
  try {
    const list = await ineFetch<IneTable[]>(`TABLAS_OPERACION/${operation}`);
    const t = list.find((x) => x.Id === id);
    return {
      id,
      name: t?.Nombre ?? `Tabla ${id}`,
      updated: parseIneDate(t?.Ultima_Modificacion),
      url: tableUrl(id),
      publicationId: t?.FK_Publicacion,
    };
  } catch {
    return { id, name: `Tabla ${id}`, updated: null, url: tableUrl(id) };
  }
}

export type PublicationDate = { id: number; publicationId: number; name: string; date: string | null; year: number };

/** Calendario de publicaciones (fechas pasadas y futuras) de una publicación del INE. */
export async function getPublicationDates(publicationId: number, revalidate = REVALIDATE_SECONDS): Promise<PublicationDate[]> {
  const list = await ineFetch<{ Id: number; FK_Publicacion: number; Nombre: string; Fecha?: number; Anyo: number }[]>(
    `PUBLICACIONFECHA_PUBLICACION/${publicationId}`,
    revalidate,
  );
  return list.map((p) => ({
    id: p.Id,
    publicationId: p.FK_Publicacion,
    name: p.Nombre,
    date: typeof p.Fecha === "number" ? new Date(p.Fecha).toISOString() : null,
    year: p.Anyo,
  }));
}
