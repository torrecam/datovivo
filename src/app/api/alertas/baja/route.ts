import { NextResponse } from "next/server";
import { unsubscribe } from "@/lib/alerts";
import { isToken } from "@/lib/tokens";

export const dynamic = "force-dynamic";

/** Baja en un clic (RFC 8058: List-Unsubscribe-Post) y formulario de /alertas/baja. */
export async function POST(req: Request) {
  const url = new URL(req.url);
  let token = url.searchParams.get("token");
  const ct = req.headers.get("content-type") ?? "";
  if (!token && (ct.includes("form") || ct.includes("multipart"))) {
    const fd = await req.formData();
    token = String(fd.get("token") ?? "");
  }
  if (!isToken(token)) return NextResponse.json({ ok: false, error: "Enlace no válido." }, { status: 400 });
  const r = await unsubscribe(token);
  if (ct.includes("application/x-www-form-urlencoded") && !url.searchParams.has("token")) {
    return NextResponse.redirect(new URL(`/alertas/baja?estado=${r.ok ? "ok" : "error"}`, req.url), 303);
  }
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 500 });
}
