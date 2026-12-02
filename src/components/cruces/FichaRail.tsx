"use client";
import { useEffect, useState } from "react";

/** Índice de la ficha: carril lateral fijo en escritorio y fila de chips fija en móvil, con la sección visible resaltada. */
export function FichaRail({ items, initial }: { items: { id: string; title: string; icon: string; color: string }[]; initial?: string | null }) {
  const [cur, setCur] = useState<string>(initial ?? items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setCur(vis.target.id);
    }, { rootMargin: "-120px 0px -60% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label="Secciones de la ficha" className="dv-rail">
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={cur === i.id ? "true" : undefined}>
              <i aria-hidden="true" style={{ background: i.color }} /><span aria-hidden="true" className="dv-rail-ic">{i.icon}</span>{i.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
