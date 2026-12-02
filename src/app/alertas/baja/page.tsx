import type { Metadata } from "next";
import { isToken } from "@/lib/tokens";

export const metadata: Metadata = { title: "Darse de baja", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function BajaPage({ searchParams }: { searchParams: Promise<{ token?: string; estado?: string }> }) {
  const { token, estado } = await searchParams;
  return (
    <div className="mx-auto max-w-xl card p-6">
      <h1 className="text-2xl font-bold">Darse de baja</h1>
      {estado === "ok" ? (
        <p className="mt-3" role="status">Hecho. Hemos borrado esta alerta y tu email asociado a ella. No volverás a recibirla.</p>
      ) : estado === "error" ? (
        <p className="mt-3" role="alert">No hemos podido completar la baja. Inténtalo de nuevo en unos minutos.</p>
      ) : isToken(token) ? (
        <form method="post" action="/api/alertas/baja" className="mt-4 space-y-3">
          <input type="hidden" name="token" value={token} />
          <button type="submit" className="btn-primary">Darme de baja de esta alerta</button>
        </form>
      ) : (
        <p className="mt-3">Usa el enlace de baja que aparece al final de cualquier email de alerta.</p>
      )}
    </div>
  );
}
