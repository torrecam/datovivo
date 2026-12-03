import { NextResponse } from "next/server";
import { historiaData } from "@/lib/historia";
import { clientIp, rateLimit } from "@/lib/security";

/** Datos públicos de un municipio para «Tu historia». Solo recibe el código INE; nada personal llega al servidor. */
export async function GET(req: Request) {
  if (!rateLimit(`hist:ip:${clientIp(req)}`, 60, 60_000)) return NextResponse.json({ error: "Demasiadas solicitudes." }, { status: 429, headers: { "Cache-Control": "no-store" } });
  const m = new URL(req.url).searchParams.get("m");
  if (!m || !/^\d{5}$/.test(m)) return NextResponse.json({ error: "Municipio no válido." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  const d = await historiaData(m);
  if (!d) return NextResponse.json({ error: "Municipio no encontrado." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(d, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400" } });
}
