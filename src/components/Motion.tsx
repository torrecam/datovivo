"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const NUM = /^([+−-]?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/;
/** Cifras que cuentan hacia arriba al entrar en pantalla ([data-count]). Sin librerías; nada con «reducir movimiento».
 *  El HTML del servidor ya trae la cifra final (accesible y sin JS); si React cambia el texto, la animación se detiene. */
function countUp(el: HTMLElement) {
  const final = el.textContent ?? ""; const m = NUM.exec(final.trim()); if (!m) return;
  const dec = m[3]?.length ?? 0; const target = Number(m[2].replace(/\./g, "") + (m[3] ? `.${m[3]}` : ""));
  if (!Number.isFinite(target) || target === 0) return;
  const fmt = new Intl.NumberFormat("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" });
  const D = Math.min(1100, 650 + String(Math.round(target)).length * 40); const t0 = performance.now(); let last = final;
  const step = (now: number) => {
    if (el.textContent !== last) return;
    const p = Math.min(1, (now - t0) / D); const e = 1 - Math.pow(1 - p, 4);
    last = p < 1 ? m[1] + fmt.format(target * e) : final; el.textContent = last;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function Motion() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); countUp(e.target as HTMLElement); } }), { threshold: 0.4 });
    const t = setTimeout(() => document.querySelectorAll<HTMLElement>("[data-count]:not([data-counted])").forEach((el) => { el.dataset.counted = ""; io.observe(el); }), 30);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [path]);
  return null;
}
