import { NextResponse } from "next/server";
import { searchMunicipios } from "@/lib/cruces/municipios";
import { clientIp, rateLimit } from "@/lib/security";

/** Buscador de municipios para el radar: solo lectura sobre la lista local (sin peticiones a terceros). */
export async function GET(req: Request) {
  if (!rateLimit(`muni:ip:${clientIp(req)}`, 120, 60_000)) {
    return NextResponse.json({ items: [], error: "Demasiadas solicitudes." }, { status: 429, headers: { "Cache-Control": "no-store" } });
  }
  const q = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 60);
  if (q.trim().length < 2) return NextResponse.json({ items: [] }, { headers: { "Cache-Control": "no-store" } });
  if (!/^[\p{L}\p{M}0-9 '’.,()\-/]+$/u.test(q)) return NextResponse.json({ items: [] }, { status: 400, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ items: searchMunicipios(q) }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
