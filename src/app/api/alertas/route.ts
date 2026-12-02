import { NextResponse } from "next/server";
import { alertsEnabled } from "@/lib/env";
import { subscribe, validateSubscribe } from "@/lib/alerts";
import { clientIp, rateLimit } from "@/lib/security";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const MAX_BODY = 2048;
const fail = (error: string, status: number, extra: Record<string, string> = {}) =>
  NextResponse.json({ ok: false, error }, { status, headers: { ...NO_STORE, ...extra } });

export async function POST(req: Request) {
  if (!alertsEnabled()) return fail("Las alertas no están activadas en este despliegue.", 503);
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return fail("Petición no válida.", 415);

  // Límite de ritmo (best effort): por IP y global. Evita que se use el formulario para enviar correos a terceros.
  if (!rateLimit(`alta:ip:${clientIp(req)}`, 5, 10 * 60_000) || !rateLimit("alta:global", 200, 60 * 60_000)) {
    return fail("Demasiadas solicitudes. Inténtalo de nuevo en unos minutos.", 429, { "Retry-After": "600" });
  }

  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return fail("Petición demasiado grande.", 413);
    body = JSON.parse(text);
  } catch {
    return fail("Petición no válida.", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail("Petición no válida.", 400);
  const b = body as Record<string, unknown>;

  // Campo trampa anti-bots: si viene relleno, fingimos éxito
  if (typeof b.website === "string" && b.website.trim() !== "") return NextResponse.json({ ok: true }, { headers: NO_STORE });
  const v = validateSubscribe(b);
  if (!v.ok) return fail(v.error, 400);

  // Máximo 3 solicitudes por email y hora (evita bombardear una bandeja con correos de confirmación)
  if (!rateLimit(`alta:email:${v.value.email}`, 3, 60 * 60_000)) {
    return NextResponse.json({ ok: true }, { headers: NO_STORE }); // misma respuesta: no revelamos nada
  }
  try {
    const r = await subscribe(v.value);
    return NextResponse.json(r, { status: r.ok ? 200 : 500, headers: NO_STORE });
  } catch (e) {
    console.error("[alertas] alta", e instanceof Error ? e.message : "error");
    return fail("No hemos podido guardar la alerta. Inténtalo de nuevo más tarde.", 500);
  }
}
