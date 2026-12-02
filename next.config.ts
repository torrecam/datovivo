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
    // «Duelo de territorios» pasó a llamarse «Cara a cara»; Next conserva los parámetros (?a=&b=)
    // v5: el radar municipal pasa a ser la ficha única de cada municipio (/municipio/[código-nombre]); /municipio?m= redirige a la ficha.
    return [
      { source: "/duelo", destination: "/cara-a-cara", statusCode: 301 },
      { source: "/radar", destination: "/municipio", statusCode: 301 },
      { source: "/radar/:path*", destination: "/municipio", statusCode: 301 },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
