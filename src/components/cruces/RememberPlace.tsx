"use client";
import { useEffect } from "react";
import { setPlace } from "@/lib/place";

/** Guarda en este navegador (localStorage) el municipio que se está viendo, para que las demás vistas lo recuerden. */
export function RememberPlace({ m, n }: { m: string; n: string }) {
  useEffect(() => { setPlace({ m, n, p: m.slice(0, 2) }); }, [m, n]);
  return null;
}
