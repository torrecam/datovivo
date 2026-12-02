import type { MetadataRoute } from "next";
const BASE = (process.env.NEXT_PUBLIC_SITE_URL || "https://datovivo-chi.vercel.app").replace(/\/$/, "");
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/alertas/confirmar", "/alertas/baja"] }], sitemap: `${BASE}/sitemap.xml` };
}
