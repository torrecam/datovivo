/** Arquitectura de información de DatoVivo: una única fuente para menú, portada, pie, cabeceras y «sigue explorando». */
export type SiteItem = { href: string; title: string; nav: string; desc: string; cta: string; isNew?: boolean };
export type SiteSection = { id: string; title: string; tagline: string; color: string; items: SiteItem[] };

export const SECTIONS: SiteSection[] = [
  {
    id: "poblacion", title: "Población", tagline: "Cómo somos, cuántos somos y cómo envejecemos", color: "#f43f5e",
    items: [
      { href: "/piramide", nav: "Pirámide", title: "La pirámide del tiempo", cta: "Ver la pirámide", isNew: true,
        desc: "España de 1971 a 2076, año a año: cómo envejece el país y dónde está tu generación." },
      { href: "/tu-vida", nav: "Tu vida en datos", title: "Tu vida en datos", cta: "Ver mi vida en datos", isNew: true,
        desc: "Tu quinta, tu esperanza de vida, tu sueldo frente a los demás y lo que ha subido tu euro." },
    ],
  },
  {
    id: "territorio", title: "Territorio", tagline: "Provincias y comunidades, comparadas", color: "#14b8a6",
    items: [
      { href: "/mapa", nav: "Mapa provincial", title: "España se mueve", cta: "Explorar el mapa", isNew: true,
        desc: "Población, edad media, envejecimiento, esperanza de vida y paro de las 52 provincias, con su evolución." },
      { href: "/cara-a-cara", nav: "Cara a cara", title: "Cara a cara", cta: "Comparar dos provincias", isNew: true,
        desc: "Dos provincias frente a frente en seis indicadores oficiales y medio siglo de población." },
      { href: "/panel", nav: "Panel por comunidad", title: "Panel por comunidad", cta: "Abrir el panel",
        desc: "Paro, IPC y población de tu comunidad autónoma comparados con España desde 2015." },
    ],
  },
  {
    id: "bolsillo", title: "Economía y bolsillo", tagline: "Precios, sueldos y lo que te afecta a ti", color: "#f59e0b",
    items: [
      { href: "/inflacion", nav: "Mi inflación", title: "Mi inflación personal", cta: "Calcular mi inflación",
        desc: "El IPC es una media: ajusta tu cesta y descubre cuánto te sube la vida a ti, en tu provincia." },
    ],
  },
  {
    id: "vivienda", title: "Vivienda", tagline: "Alquiler, renta y presión turística", color: "#6366f1",
    items: [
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
  "/piramide": ["/tu-vida", "/mapa", "/cara-a-cara"],
  "/tu-vida": ["/inflacion", "/piramide", "/alquiler"],
  "/mapa": ["/cara-a-cara", "/panel", "/piramide"],
  "/cara-a-cara": ["/mapa", "/panel", "/tu-vida"],
  "/panel": ["/cara-a-cara", "/alertas", "/inflacion"],
  "/inflacion": ["/tu-vida", "/alquiler", "/alertas"],
  "/alquiler": ["/inflacion", "/tu-vida", "/alertas"],
  "/alertas": ["/panel", "/inflacion", "/mapa"],
};
