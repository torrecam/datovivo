"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getPlace, muniHref } from "@/lib/place";
import { BLOCKS, isVista, blockOfVista } from "@/lib/site";

/** Destino de las rutas antiguas sin municipio (/municipio?v=comprar…): si hay un municipio guardado en este navegador,
 *  abre esa pestaña de su ficha conservando el resto de parámetros; si no, se queda en el buscador. */
export function ForwardToPlace({ vista }: { vista: string }) {
  const router = useRouter();
  useEffect(() => {
    const p = getPlace(); if (!p || !isVista(vista)) return;
    const q = new URLSearchParams(window.location.search); q.delete("v");
    const block = blockOfVista(vista) ?? BLOCKS[0].id; const qs = q.toString();
    router.replace(`${muniHref(p.m, p.n)}/${vista}${qs ? `?${qs}` : ""}#${block}`);
  }, [router, vista]);
  return null;
}
