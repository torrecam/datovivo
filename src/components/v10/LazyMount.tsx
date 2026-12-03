"use client";
import { useEffect, useRef, useState } from "react";

/** Monta la gráfica solo cuando se acerca a la pantalla (carga diferida real: ni SVG en el HTML ni trabajo hasta entonces). */
export function LazyMount({ children, className = "", minH = "12rem" }: { children: React.ReactNode; className?: string; minH?: string }) {
  const ref = useRef<HTMLDivElement>(null); const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return; if (!("IntersectionObserver" in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "240px" }); io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className} style={{ minHeight: on ? undefined : minH }}>{on ? children : <div className="dv-skel h-full w-full" style={{ minHeight: minH }} aria-hidden="true" />}</div>;
}
