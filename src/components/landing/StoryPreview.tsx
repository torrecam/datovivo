"use client";
import { useEffect, useState } from "react";

/** Mini teléfono con tarjetas que rotan: adelanto visual de «Tu historia», sin datos personales. */
const SLIDES = [
  { bg: ["#7c3aed", "#db2777", "#fb923c"], k: "Tu historia en datos", big: "Logroño", line: "Desde que naciste hasta hoy" },
  { bg: ["#0d9488", "#2563eb", "#7c3aed"], k: "Hoy · padrón", big: "152.150", line: "vecinos en tu municipio" },
  { bg: ["#ea580c", "#db2777", "#7c3aed"], k: "Lo que cuesta vivir", big: "513 €", line: "alquiler mediano al mes" },
  { bg: ["#b45309", "#dc2626", "#9f1239"], k: "Tus euros desde entonces", big: "845 €", line: "valen hoy 100 € de 1978" },
  { bg: ["#0e7490", "#059669", "#a3e635"], k: "De dónde viene la gente", big: "6.313", line: "llegadas a tu provincia" },
] as const;

export function StoryPreview() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (q.matches) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % SLIDES.length), 2800);
    return () => window.clearInterval(t);
  }, []);
  const s = SLIDES[i];
  return (
    <div className="dv-land-phone" aria-hidden="true">
      <i className="dv-land-phone-back a" />
      <i className="dv-land-phone-back b" />
      <article key={s.k} className="dv-land-phone-front" style={{ background: `linear-gradient(165deg, ${s.bg[0]}, ${s.bg[1]} 55%, ${s.bg[2]})` }}>
        <span className="dv-land-phone-bars"><i /><i /><i /><i /><i /></span>
        <p className="k">{s.k}</p>
        <p className="big">{s.big}</p>
        <p className="line">{s.line}</p>
      </article>
    </div>
  );
}
