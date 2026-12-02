import type { MetadataRoute } from "next";
import { ALL_ITEMS } from "@/lib/site";
import { getRadar } from "@/lib/cruces/data";
import { muniHref } from "@/lib/place";

export const revalidate = 86400;
const BASE = (process.env.NEXT_PUBLIC_SITE_URL || "https://datovivo-chi.vercel.app").replace(/\/$/, "");

/** Portada, vistas, páginas legales y la ficha de cada municipio del padrón. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const views = ["/", ...ALL_ITEMS.map((i) => i.href), "/metodologia", "/aviso-legal", "/privacidad"];
  const fast = new Set(["/deposito", "/"]);
  return [
    ...views.map((p) => ({ url: BASE + p, lastModified: now, changeFrequency: (fast.has(p) ? "hourly" : "weekly") as "hourly" | "weekly", priority: p === "/" ? 1 : 0.8 })),
    ...Object.entries(getRadar().munis).map(([c, r]) => ({ url: BASE + muniHref(c, r[0]), lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
