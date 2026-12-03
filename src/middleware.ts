import { NextRequest, NextResponse } from "next/server";

/** Host de producción anterior. El canónico es powstats.vercel.app. */
const LEGACY_HOSTS = new Set(["datovivo-chi.vercel.app"]);
const CANONICAL = "https://powstats.vercel.app";

/**
 * 301 de datovivo-chi.vercel.app → powstats.vercel.app conservando ruta y query.
 * Se excluyen /api (p. ej. el cron de alertas) y estáticos, para no romper jobs ni assets.
 */
export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  if (!LEGACY_HOSTS.has(host)) return NextResponse.next();
  const dest = new URL(request.nextUrl.pathname + request.nextUrl.search, CANONICAL);
  return NextResponse.redirect(dest, 301);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|_next/data|icon(?:\\.svg)?|apple-icon|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|opengraph-image|twitter-image).*)",
  ],
};
