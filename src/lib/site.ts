/** Arquitectura de información (v5): la ficha de cada municipio es la columna vertebral y el menú entra por pregunta.
 *  Una única fuente para menú, portada, pie, migas y «sigue explorando». */
export type SiteItem = { href: string; title: string; nav: string; desc: string; cta: string; icon: string; isNew?: boolean };
export type SiteSection = { id: string; title: string; icon: string; tagline: string; color: string; items: SiteItem[] };

export const SECTIONS: SiteSection[] = [
  {
    id: "sitio", title: "Mi sitio", icon: "📍", tagline: "Tu municipio y tu comunidad, en una pantalla", color: "#14b8a6",
    items: [
      { href: "/municipio", nav: "Ficha de mi municipio", title: "Ficha de tu municipio", cta: "Ver mi municipio", icon: "📍", isNew: true,
        desc: "Casa, bolsillo, trabajo, gente, clima y su municipio gemelo." },
      { href: "/panel", nav: "Mi comunidad", title: "Panel por comunidad", cta: "Abrir el panel", icon: "📊",
        desc: "Paro, IPC y población de tu comunidad frente a España." },
    ],
  },
  {
    id: "casa", title: "Mi casa", icon: "🏠", tagline: "Alquilar, comprar y lo que pesa en tu sueldo", color: "#6366f1",
    items: [
      { href: "/cuanto-cuesta", nav: "¿Cuánto cuesta vivir aquí?", title: "¿Cuánto cuesta vivir aquí?", cta: "Ver mi municipio", icon: "🏠",
        desc: "Alquiler e hipoteca frente a los ingresos, en 2.500 municipios." },
      { href: "/hipoteca", nav: "Hipoteca o alquiler", title: "Hipoteca contra alquiler", cta: "Hacer las cuentas", icon: "🔑",
        desc: "Cuota frente a alquiler en tu provincia desde 2011." },
      { href: "/alquiler", nav: "Termómetro del alquiler", title: "Termómetro del alquiler", cta: "Ver mi municipio", icon: "🌡️",
        desc: "Alquiler frente a renta y viviendas turísticas." },
    ],
  },
  {
    id: "bolsillo", title: "Mi bolsillo", icon: "💶", tagline: "Precios y sueldos que te tocan a ti", color: "#f59e0b",
    items: [
      { href: "/deposito", nav: "Llenar el depósito", title: "¿Cuánto te cuesta llenar el depósito?", cta: "Ver precios de hoy", icon: "⛽", isNew: true,
        desc: "Precio de hoy en las 11.000 gasolineras, frente a tu renta." },
      { href: "/inflacion", nav: "Mi inflación", title: "Mi inflación personal", cta: "Calcular mi inflación", icon: "🛒",
        desc: "Ajusta tu cesta y mira cuánto te sube la vida a ti." },
      { href: "/tu-vida", nav: "Tu vida en datos", title: "Tu vida en datos", cta: "Ver mi vida en datos", icon: "🎂",
        desc: "Tu quinta, tu esperanza de vida y tu sueldo frente a los demás." },
    ],
  },
  {
    id: "gente", title: "Mi gente", icon: "👥", tagline: "Cómo somos y cómo envejecemos", color: "#f43f5e",
    items: [
      { href: "/calor", nav: "Más calor, más mayores", title: "Más calor, más mayores", cta: "Ver mi provincia", icon: "🌡️", isNew: true,
        desc: "Días de 35 °C desde 1961 frente a la población mayor." },
      { href: "/piramide", nav: "La pirámide", title: "La pirámide del tiempo", cta: "Ver la pirámide", icon: "👵",
        desc: "España de 1971 a 2076, año a año." },
    ],
  },
  {
    id: "comparar", title: "Comparar", icon: "🌍", tagline: "Frente a otra provincia o frente a Europa", color: "#3b82f6",
    items: [
      { href: "/cara-a-cara", nav: "Cara a cara", title: "Cara a cara", cta: "Comparar dos provincias", icon: "🆚",
        desc: "Dos provincias frente a frente en seis indicadores." },
      { href: "/mapa", nav: "Mapa provincial", title: "España se mueve", cta: "Explorar el mapa", icon: "🗺️",
        desc: "52 provincias en cinco indicadores, con su evolución." },
      { href: "/europa", nav: "Mi región en Europa", title: "Tu región en Europa", cta: "Comparar con Europa", icon: "🇪🇺",
        desc: "Tu comunidad entre las 240 regiones de la UE." },
    ],
  },
  {
    id: "alertas", title: "Alertas", icon: "🔔", tagline: "Te avisamos cuando sale un dato nuevo", color: "#8794a8",
    items: [
      { href: "/alertas", nav: "Alertas por email", title: "Alertas por email", cta: "Crear una alerta", icon: "🔔",
        desc: "El día en que el INE publica, o al cruzar tu umbral." },
    ],
  },
];

export const ALL_ITEMS = SECTIONS.flatMap((s) => s.items.map((i) => ({ ...i, section: s })));
export const sectionOf = (href: string) => SECTIONS.find((s) => s.items.some((i) => href === i.href || href.startsWith(i.href + "/")));
export const itemOf = (href: string) => ALL_ITEMS.find((i) => i.href === href);

/** Saltos recomendados entre vistas (cruces con sentido), en orden de interés. */
export const RELATED: Record<string, string[]> = {
  "/municipio": ["/cuanto-cuesta", "/deposito", "/calor"],
  "/panel": ["/municipio", "/cara-a-cara", "/alertas"],
  "/cuanto-cuesta": ["/hipoteca", "/municipio", "/alquiler"],
  "/hipoteca": ["/cuanto-cuesta", "/inflacion", "/alquiler"],
  "/alquiler": ["/cuanto-cuesta", "/hipoteca", "/municipio"],
  "/deposito": ["/inflacion", "/municipio", "/cuanto-cuesta"],
  "/inflacion": ["/deposito", "/hipoteca", "/alertas"],
  "/tu-vida": ["/cuanto-cuesta", "/inflacion", "/piramide"],
  "/calor": ["/piramide", "/municipio", "/mapa"],
  "/piramide": ["/calor", "/tu-vida", "/europa"],
  "/cara-a-cara": ["/mapa", "/europa", "/municipio"],
  "/mapa": ["/municipio", "/cara-a-cara", "/calor"],
  "/europa": ["/cara-a-cara", "/mapa", "/piramide"],
  "/alertas": ["/panel", "/inflacion", "/deposito"],
};
