import { NextResponse } from "next/server";
import { getRadar, validMuni } from "@/lib/cruces/data";
import { cheapest, getCarburantes } from "@/lib/cruces/fuel";
import { provinciaNames } from "@/lib/catalog";
import { clientIp, rateLimit } from "@/lib/security";

/** Gasolineras más baratas de un municipio. Solo lectura sobre la copia cacheada de MITECO (la URL externa es fija):
 *  el código de municipio se valida contra la lista blanca del padrón y nunca llega a una petición externa. */
export async function GET(req: Request) {
  const noStore = { "Cache-Control": "no-store" };
  if (!rateLimit(`carb:ip:${clientIp(req)}`, 60, 60_000)) return NextResponse.json({ error: "Demasiadas solicitudes." }, { status: 429, headers: { ...noStore, "Retry-After": "60" } });
  const R = getRadar();
  const m = validMuni(new URL(req.url).searchParams.get("m"), R.munis);
  if (!m) return NextResponse.json({ error: "Municipio no válido." }, { status: 400, headers: noStore });
  const c = await getCarburantes();
  return NextResponse.json(
    { m, name: R.munis[m][0], prov: R.munis[m][1], provName: provinciaNames[R.munis[m][1]] ?? "", fecha: c.fecha, live: c.live, g: cheapest(c, m, "g"), s: cheapest(c, m, "s") },
    { headers: { "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=1800" } },
  );
}
