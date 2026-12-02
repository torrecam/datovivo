/** Arquitectura de información de DatoVivo: una única fuente para menú, portada, pie, cabeceras y «sigue explorando». */
export type SiteItem = { href: string; title: string; nav: string; desc: string; cta: string; isNew?: boolean };
export type SiteSection = { id: string; title: string; tagline: string; color: string; items: SiteItem[] };

export const SECTIONS: SiteSection[] = [
  {
    id: "poblacion", title: "Población", tagline: "Cómo somos, cuántos somos y cómo envejecemos", color: "#f43f5e",
    items: [
      { href: "/piramide", nav: "Pirámide", title: "La pirámide del tiempo", cta: "Ver la pirámide",
        desc: "España de 1971 a 2076, año a año: cómo envejece el país y dónde está tu generación." },
      { href: "/tu-vida", nav: "Tu vida en datos", title: "Tu vida en datos", cta: "Ver mi vida en datos",
        desc: "Tu quinta, tu esperanza de vida, tu sueldo frente a los demás y lo que ha subido tu euro." },
    ],
  },
  {
    id: "territorio", title: "Territorio", tagline: "Provincias y comunidades, comparadas", color: "#14b8a6",
    items: [
      { href: "/mapa", nav: "Mapa provincial", title: "España se mueve", cta: "Explorar el mapa",
        desc: "Población, edad media, envejecimiento, esperanza de vida y paro de las 52 provincias, con su evolución." },
      { href: "/cara-a-cara", nav: "Cara a cara", title: "Cara a cara", cta: "Comparar dos provincias",
        desc: "Dos provincias frente a frente en seis indicadores oficiales y medio siglo de población." },
      { href: "/panel", nav: "Panel por comunidad", title: "Panel por comunidad", cta: "Abrir el panel",
        desc: "Paro, IPC y población de tu comunidad autónoma comparados con España desde 2015." },
      { href: "/radar", nav: "Radar de tu municipio", title: "Radar de tu municipio", cta: "Ver mi municipio", isNew: true,
        desc: "Paro registrado mes a mes, población, alquiler y renta de cualquiera de los 8.000 municipios." },
      { href: "/europa", nav: "Tu región en Europa", title: "Tu región en Europa", cta: "Comparar con Europa", isNew: true,
        desc: "Tu comunidad entre las 240 regiones de la UE en PIB, paro, edad, esperanza de vida y estudios, y sus regiones gemelas." },
    ],
  },
  {
    id: "bolsillo", title: "Economía y bolsillo", tagline: "Precios, sueldos y lo que te afecta a ti", color: "#f59e0b",
    items: [
      { href: "/inflacion", nav: "Mi inflación", title: "Mi inflación personal", cta: "Calcular mi inflación",
        desc: "El IPC es una media: ajusta tu cesta y descubre cuánto te sube la vida a ti, en tu provincia." },
      { href: "/hipoteca", nav: "Hipoteca o alquiler", title: "Hipoteca contra alquiler", cta: "Hacer las cuentas", isNew: true,
        desc: "La cuota de una hipoteca nueva frente al alquiler en tu provincia desde 2011, con Euríbor, IPC y valor tasado. Supuestos editables." },
    ],
  },
  {
    id: "vivienda", title: "Vivienda", tagline: "Alquiler, hipoteca, renta y presión turística", color: "#6366f1",
    items: [
      { href: "/cuanto-cuesta", nav: "¿Cuánto cuesta vivir aquí?", title: "¿Cuánto cuesta vivir aquí?", cta: "Ver mi municipio", isNew: true,
        desc: "Qué parte de los ingresos de un hogar se va en el alquiler o en la hipoteca, en 2.500 municipios." },
      { href: "/alquiler", nav: "Termómetro del alquiler", title: "Termómetro del alquiler", cta: "Ver mi municipio",
        desc: "Alquiler frente a renta y peso de las viviendas turísticas en los municipios de más de 10.000 habitantes." },
    ],
  },
  {
    id: "alertas", title: "Alertas", tagline: "Te avisamos cuando sale un dato nuevo", color: "#8794a8",
    items: [
      { href: "/alertas", nav: "Alertas por email", title: "Alertas por email", cta: "Crear una alerta",
        desc: "El mismo día en que el INE publica, o cuando una serie cruza el umbral que elijas. También por RSS." },
    ],
  },
];

export const ALL_ITEMS = SECTIONS.flatMap((s) => s.items.map((i) => ({ ...i, section: s })));
export const sectionOf = (href: string) => SECTIONS.find((s) => s.items.some((i) => href === i.href || href.startsWith(i.href + "/")));
export const itemOf = (href: string) => ALL_ITEMS.find((i) => i.href === href);

/** Saltos recomendados entre vistas (cruces con sentido), en orden de interés. */
export const RELATED: Record<string, string[]> = {
  "/piramide": ["/tu-vida", "/europa", "/cara-a-cara"],
  "/tu-vida": ["/cuanto-cuesta", "/inflacion", "/piramide"],
  "/mapa": ["/radar", "/cara-a-cara", "/europa"],
  "/cara-a-cara": ["/mapa", "/europa", "/radar"],
  "/panel": ["/radar", "/cara-a-cara", "/alertas"],
  "/radar": ["/cuanto-cuesta", "/mapa", "/alquiler"],
  "/europa": ["/cara-a-cara", "/mapa", "/piramide"],
  "/inflacion": ["/hipoteca", "/tu-vida", "/alertas"],
  "/hipoteca": ["/cuanto-cuesta", "/inflacion", "/alquiler"],
  "/cuanto-cuesta": ["/hipoteca", "/alquiler", "/radar"],
  "/alquiler": ["/cuanto-cuesta", "/hipoteca", "/radar"],
  "/alertas": ["/panel", "/inflacion", "/mapa"],
};
