import { NextResponse } from "next/server";
import { unsubscribe } from "@/lib/alerts";
import { isToken } from "@/lib/tokens";
import { clientIp, rateLimit } from "@/lib/security";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/** Baja en un clic (RFC 8058: List-Unsubscribe-Post) y formulario de /alertas/baja. */
export async function POST(req: Request) {
  if (!rateLimit(`baja:ip:${clientIp(req)}`, 30, 10 * 60_000)) {
    return NextResponse.json({ ok: false, error: "Demasiadas solicitudes." }, { status: 429, headers: NO_STORE });
  }
  const url = new URL(req.url);
  let token = url.searchParams.get("token");
  const ct = (req.headers.get("content-type") ?? "").toLowerCase();
  const isForm = ct.includes("application/x-www-form-urlencoded") || ct.includes("multipart/form-data");
  if (!token && isForm) {
    try {
      const fd = await req.formData();
      token = String(fd.get("token") ?? "");
    } catch {
      return NextResponse.json({ ok: false, error: "Petición no válida." }, { status: 400, headers: NO_STORE });
    }
  }
  if (!isToken(token)) return NextResponse.json({ ok: false, error: "Enlace no válido." }, { status: 400, headers: NO_STORE });
  const r = await unsubscribe(token);
  if (isForm && !url.searchParams.has("token")) {
    // Redirección siempre a una ruta fija de nuestro propio sitio (sin parámetros controlados por el usuario)
    return NextResponse.redirect(`${env.siteUrl}/alertas/baja?estado=${r.ok ? "ok" : "error"}`, 303);
  }
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 500, headers: NO_STORE });
}
