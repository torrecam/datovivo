import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { runAlertsCron } from "@/lib/alerts";
import { safeEqual } from "@/lib/security";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Lo llama Vercel Cron a diario (ver vercel.json) tras las publicaciones del INE (~9:00, hora de Madrid).
 * Requiere "Authorization: Bearer <CRON_SECRET>". Parámetros opcionales: ?force=1 (revisa todas las series) y ?day=AAAA-MM-DD.
 */
export async function GET(req: Request) {
  if (!env.cronSecret) return NextResponse.json({ ok: false, error: "CRON_SECRET no configurado" }, { status: 503 });
  if (!safeEqual(req.headers.get("authorization") ?? "", `Bearer ${env.cronSecret}`)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }
  const url = new URL(req.url);
  const day = url.searchParams.get("day");
  try {
    const result = await runAlertsCron({
      force: url.searchParams.get("force") === "1",
      day: day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined,
    });
    console.log("[cron] alertas", JSON.stringify(result));
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("[cron] error", e);
    return NextResponse.json({ ok: false, error: "Error al revisar las alertas" }, { status: 500 });
  }
}
