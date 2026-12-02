"use client";
import { useState } from "react";

/** Comparte la URL actual (con el estado de la vista) con el menú nativo del móvil o copiándola al portapapeles. */
export function ShareButton({ title, text, label = "Compartir esta vista", className = "btn-ghost" }: { title: string; text?: string; label?: string; className?: string }) {
  const [msg, setMsg] = useState("");
  const done = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" className={className} onClick={async () => {
        const url = window.location.href;
        if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
          try { await navigator.share({ title, text, url }); return; } catch { /* cancelado */ }
        }
        try { await navigator.clipboard.writeText(url); done("Enlace copiado"); } catch { done("No se pudo copiar: copia la dirección del navegador"); }
      }}>
        <span aria-hidden="true">↗ </span>{label}
      </button>
      <span role="status" aria-live="polite" className="text-sm text-muted">{msg}</span>
    </span>
  );
}

/** Actualiza la URL sin recargar ni añadir entradas al historial. */
export function syncUrl(params: Record<string, string | number | null>) {
  const u = new URL(window.location.href);
  for (const [k, v] of Object.entries(params)) { if (v == null || v === "") u.searchParams.delete(k); else u.searchParams.set(k, String(v)); }
  window.history.replaceState(window.history.state, "", u);
}
