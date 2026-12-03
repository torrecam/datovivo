/** Arquitectura de información (v6, «Un buscador y una ficha»).
 *  Tres destinos visibles: la ficha de tu municipio (con bloques y pestañas), Explorar España y Comparar; Alertas es un icono global. */
export type Tab = { v: string; label: string };
export type Block = { id: string; title: string; icon: string; color: string; tabs?: Tab[] };

/** Bloques de la ficha, en orden. Las pestañas son subrutas: /municipio/[código-nombre]/[v] (sin pestaña = resumen del bloque). */
export const BLOCKS: Block[] = [
  { id: "resumen", title: "Resumen", icon: "✨", color: "#14b8a6" },
  { id: "vivienda", title: "Vivienda", icon: "🏠", color: "#6366f1",
    tabs: [{ v: "alquilar", label: "Alquilar" }, { v: "comprar", label: "Comprar" }, { v: "evolucion", label: "Evolución" }, { v: "tension", label: "Tensión" }, { v: "turismo", label: "Turismo" }] },
  { id: "precios", title: "Precios", icon: "🛒", color: "#f59e0b", tabs: [{ v: "deposito", label: "Depósito" }, { v: "inflacion", label: "Mi inflación" }, { v: "gasto", label: "Calendario" }] },
  { id: "trabajo", title: "Trabajo", icon: "💼", color: "#3b82f6" },
  { id: "poblacion", title: "Población", icon: "👥", color: "#f43f5e", tabs: [{ v: "piramide", label: "Pirámide" }, { v: "quinta", label: "Tu quinta" }, { v: "vaciado", label: "Vaciado" }, { v: "flujos", label: "Migraciones" }] },
  { id: "clima", title: "Clima", icon: "🌡️", color: "#ef4444" },
  { id: "comparar", title: "Comparar", icon: "⚖️", color: "#0ea5e9", tabs: [{ v: "huella", label: "Huella" }] },
];
export const VISTAS = BLOCKS.flatMap((b) => (b.tabs ?? []).map((t) => ({ ...t, block: b.id })));
export const blockOfVista = (v?: string) => VISTAS.find((x) => x.v === v)?.block ?? null;
export const isVista = (v: unknown): v is string => typeof v === "string" && VISTAS.some((x) => x.v === v);
/** v7: cada bloque es una pantalla con su ruta (/municipio/[código-nombre]/[bloque]/[pestaña]); el resumen es la raíz.
 *  `fichaPath("comprar")` → "vivienda/comprar"; `fichaPath("trabajo")` → "trabajo"; otra cosa → null. */
export function fichaPath(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = VISTAS.find((x) => x.v === v); if (t) return `${t.block}/${t.v}`;
  return BLOCKS.some((b) => b.id === v && b.id !== "resumen") ? v : null;
}
export const blockById = (id: string) => BLOCKS.find((b) => b.id === id)!;

export type HubItem = { href: string; title: string; icon: string; desc: string; color: string; topic?: Topic; anim?: boolean };
/** v10: temas de Explorar (la clasificación general se mantiene; las animadas llevan ▶ y además se destacan arriba). */
export const TOPICS = ["Población", "Vivienda", "Precios", "Trabajo", "Clima"] as const;
export type Topic = (typeof TOPICS)[number];
/** Explorar España: un hub de tarjetas grandes, sin submenús. */
export const EXPLORAR: HubItem[] = [
  { href: "/explorar/puntos", title: "España, punto a punto", icon: "🟢", desc: "8.100 municipios que crecen o se vacían, año a año.", color: "#14b8a6", topic: "Población", anim: true },
  { href: "/explorar/carrera", title: "La carrera", icon: "🏁", desc: "Provincias y municipios, 1996–hoy, a toda velocidad.", color: "#818cf8", topic: "Población", anim: true },
  { href: "/explorar/reloj", title: "El reloj de la población", icon: "⏱️", desc: "Cada cuánto nace un bebé y muere una persona.", color: "#fb7185", topic: "Población", anim: true },
  { href: "/explorar/migraciones", title: "De dónde viene la gente", icon: "🔀", desc: "Quién llega y quién se va, provincia a provincia.", color: "#22d3ee", topic: "Población", anim: true },
  { href: "/explorar/piramide", title: "La pirámide del tiempo", icon: "👵", desc: "España de 1971 a 2076, año a año.", color: "#f43f5e", topic: "Población", anim: true },
  { href: "/explorar/mapa", title: "España se mueve", icon: "🗺️", desc: "52 provincias, medio siglo, cinco indicadores.", color: "#14b8a6", topic: "Población", anim: true },
  { href: "/explorar/burbujas", title: "Alquiler en movimiento", icon: "🫧", desc: "Tamaño y alquiler de los municipios, año a año.", color: "#f472b6", topic: "Vivienda", anim: true },
  { href: "/explorar/turismo", title: "Huella del turismo", icon: "🧳", desc: "Pisos turísticos y alquiler, municipio a municipio.", color: "#ec4899", topic: "Vivienda" },
  { href: "/explorar/espiral", title: "La espiral de los precios", icon: "🌀", desc: "Inflación mes a mes desde 1962.", color: "#f97316", topic: "Precios", anim: true },
  { href: "/explorar/empleo", title: "El río del empleo", icon: "🌊", desc: "Agricultura, industria, construcción y servicios desde 2008.", color: "#22d3ee", topic: "Trabajo", anim: true },
  { href: "/explorar/comunidades", title: "Tu comunidad", icon: "📊", desc: "Paro, IPC y población frente a España.", color: "#3b82f6", topic: "Trabajo" },
  { href: "/explorar/calor", title: "Más calor, más mayores", icon: "🌡️", desc: "Días de 35 °C desde 1961 y población mayor.", color: "#ef4444", topic: "Clima", anim: true },
];
/** Comparar: un único comparador con tres pestañas. */
export const COMPARAR: HubItem[] = [
  { href: "/comparar", title: "Cara a cara", icon: "🆚", desc: "Dos provincias frente a frente.", color: "#0ea5e9" },
  { href: "/comparar/gemelo", title: "Municipio gemelo", icon: "🪞", desc: "Los que más se parecen al tuyo.", color: "#0ea5e9" },
  { href: "/comparar/europa", title: "Tu región en Europa", icon: "🇪🇺", desc: "Entre las regiones de la UE.", color: "#0ea5e9" },
];

export const NAV = [
  { href: "/explorar", title: "Explorar España", color: "#14b8a6" },
  { href: "/comparar", title: "Comparar", color: "#0ea5e9" },
];

/** Migas y color de cada destino. */
export function sectionOf(href: string): { title: string; color: string; href: string } | null {
  if (href.startsWith("/explorar")) return { title: "Explorar España", color: "#14b8a6", href: "/explorar" };
  if (href.startsWith("/comparar")) return { title: "Comparar", color: "#0ea5e9", href: "/comparar" };
  if (href.startsWith("/municipio")) return { title: "Tu municipio", color: "#14b8a6", href: "/municipio" };
  if (href.startsWith("/alertas")) return { title: "Alertas", color: "#8794a8", href: "/alertas" };
  return null;
}

/** Vistas indexables (además de las 8.135 fichas). */
export const VIEWS = ["/", "/municipio", "/explorar", ...EXPLORAR.map((i) => i.href), ...COMPARAR.map((i) => i.href), "/alertas", "/metodologia", "/aviso-legal", "/privacidad"];
