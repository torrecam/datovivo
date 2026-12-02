import type { NextConfig } from "next";

/**
 * CSP compatible con next/font (fuentes autoalojadas), Recharts (SVG + estilos en línea) y los scripts en línea
 * de hidratación de Next y del tema. Sin nonces (las páginas son estáticas/ISR), por eso 'unsafe-inline' en script.
 * Se bloquea todo lo demás: objetos, iframes, <base>, formularios a otros orígenes y cualquier conexión externa.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // v6 («Un buscador y una ficha»): las 14 vistas antiguas pasan a ser pestañas de la ficha, de Explorar España o de Comparar.
    // Todas con 301; Next conserva la query original (?m=, ?p=, ?a=&b=…). Los códigos se validan con regex y después en la página.
    const m = (key: string) => [{ type: "query" as const, key, value: "^(?<m>\\d{5})$" }];
    const r = (source: string, destination: string, has?: ReturnType<typeof m>) => ({ source, destination, statusCode: 301 as const, ...(has ? { has } : {}) });
    return [
      r("/municipio", "/municipio/:m", m("m")),
      // v7: las pestañas de la ficha pasan a colgar de su bloque (/vivienda/comprar…); las URLs de v6 siguen funcionando.
      r("/municipio/:slug/:v(alquilar|comprar|evolucion|tension)", "/municipio/:slug/vivienda/:v"),
      r("/municipio/:slug/:v(deposito|inflacion)", "/municipio/:slug/precios/:v"),
      r("/municipio/:slug/:v(piramide|quinta)", "/municipio/:slug/poblacion/:v"),
      r("/municipio/:slug/resumen", "/municipio/:slug"),
      r("/radar", "/municipio/:m", m("m")), r("/radar", "/municipio"), r("/radar/:path*", "/municipio"),
      r("/cuanto-cuesta", "/municipio/:m/vivienda/alquilar", m("m")), r("/cuanto-cuesta", "/municipio?v=alquilar"),
      r("/hipoteca", "/municipio?v=comprar"),
      r("/alquiler", "/municipio/:m/vivienda/evolucion", m("muni")), r("/alquiler", "/municipio?v=evolucion"),
      r("/deposito", "/municipio/:m/precios/deposito", m("m")), r("/deposito", "/municipio?v=deposito"),
      r("/inflacion", "/municipio?v=inflacion"),
      r("/tu-vida", "/municipio?v=quinta"),
      r("/panel", "/explorar/comunidades"),
      r("/piramide", "/explorar/piramide"),
      r("/calor", "/explorar/calor"),
      r("/mapa", "/explorar/mapa"),
      r("/cara-a-cara", "/comparar"), r("/duelo", "/comparar"),
      r("/europa", "/comparar/europa"),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
