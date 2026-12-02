import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { confirmAlert } from "@/lib/alerts";
import { isToken } from "@/lib/tokens";

export const metadata: Metadata = { title: "Confirmar alerta", robots: { index: false } };
export const dynamic = "force-dynamic";

async function confirmAction(fd: FormData) {
  "use server";
  const token = String(fd.get("token") ?? "");
  if (!isToken(token)) redirect("/alertas/confirmar?estado=invalido");
  const r = await confirmAlert(token);
  redirect(r.ok ? `/alertas/confirmar?estado=ok&d=${encodeURIComponent(r.description)}` : `/alertas/confirmar?estado=${r.reason === "disabled" ? "off" : "invalido"}`);
}

export default async function ConfirmarPage({ searchParams }: { searchParams: Promise<{ token?: string; estado?: string; d?: string }> }) {
  const { token, estado, d } = await searchParams;
  return (
    <div className="mx-auto max-w-xl card p-6">
      <h1 className="text-2xl font-bold">Confirmar alerta</h1>
      {estado === "ok" ? (
        <p className="mt-3" role="status">✅ Alerta activada. Te avisaremos {d}. Cada email incluye un enlace para darte de baja.</p>
      ) : estado === "invalido" ? (
        <p className="mt-3" role="alert">El enlace no es válido o ya se usó. Si han pasado más de 7 días, crea la alerta de nuevo.</p>
      ) : estado === "off" ? (
        <p className="mt-3" role="alert">Las alertas no están activadas en este despliegue.</p>
      ) : isToken(token) ? (
        <form action={confirmAction} className="mt-4 space-y-3">
          <input type="hidden" name="token" value={token} />
          <p>Pulsa el botón para activar tu alerta.</p>
          <button type="submit" className="btn-primary">Confirmar mi alerta</button>
        </form>
      ) : (
        <p className="mt-3">Falta el código de confirmación. Usa el enlace del email que te enviamos.</p>
      )}
    </div>
  );
}
