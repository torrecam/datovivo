import { NextResponse } from "next/server";
import { alertsEnabled } from "@/lib/env";
import { subscribe, validateSubscribe } from "@/lib/alerts";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!alertsEnabled()) {
    return NextResponse.json({ ok: false, error: "Las alertas no están activadas en este despliegue." }, { status: 503 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Petición no válida." }, { status: 400 });
  }
  // Campo trampa anti-bots: si viene relleno, fingimos éxito
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });
  const v = validateSubscribe(body);
  if (!v.ok) return NextResponse.json({ ok: false, error: v.error }, { status: 400 });
  const r = await subscribe(v.value);
  return NextResponse.json(r, { status: r.ok ? 200 : 500 });
}
