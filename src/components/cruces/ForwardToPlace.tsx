"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getPlace, muniHref } from "@/lib/place";
import { fichaPath } from "@/lib/site";

/** Destino de las rutas antiguas sin municipio (/municipio?v=comprar…): si hay un municipio guardado en este navegador,
 *  abre esa pestaña de su ficha conservando el resto de parámetros; si no, se queda en el buscador. */
export function ForwardToPlace({ vista }: { vista: string }) {
  const router = useRouter();
  useEffect(() => {
    const p = getPlace(); const sub = fichaPath(vista); if (!p || !sub) return;
    const q = new URLSearchParams(window.location.search); q.delete("v"); const qs = q.toString();
    router.replace(`${muniHref(p.m, p.n)}/${sub}${qs ? `?${qs}` : ""}`);
  }, [router, vista]);
  return null;
}
