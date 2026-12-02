"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clearPlace, getPlace, muniHref, PLACE_EVENT, type Place } from "@/lib/place";

/** Acceso a la ficha del municipio guardado en este navegador (o nada si no hay ninguno). */
/** `to`: ruta que recibe el municipio como ?m= (p. ej. /comparar/gemelo); por defecto, su ficha. */
export function MyPlaceLink({ className = "btn-primary no-underline", to }: { className?: string; to?: string }) {
  const [p, setP] = useState<Place | null>(null);
  useEffect(() => { const f = () => setP(getPlace()); f(); window.addEventListener(PLACE_EVENT, f); return () => window.removeEventListener(PLACE_EVENT, f); }, []);
  if (!p) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Link href={to ? `${to}?m=${p.m}` : muniHref(p.m, p.n)} className={className}>📍 {to ? `Usar ${p.n}` : `Volver a ${p.n}`}</Link>
      <button type="button" className="text-sm text-muted underline" onClick={clearPlace}>Olvidar</button>
    </span>
  );
}
