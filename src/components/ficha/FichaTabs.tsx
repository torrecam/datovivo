"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type T = { id: string; title: string; icon: string; color: string };
/** Barra de pestañas de la ficha: fija bajo la cabecera, con desplazamiento horizontal en móvil y la pestaña activa siempre a la vista. */
export function FichaTabs({ base, items }: { base: string; items: T[] }) {
  const path = usePathname();
  const seg = /^\/municipio\/[^/]+\/([a-z]+)/.exec(path)?.[1] ?? "resumen";
  const ul = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const a = ul.current?.querySelector<HTMLElement>('[aria-current="page"]'); const box = ul.current;
    if (a && box && box.scrollWidth > box.clientWidth) box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
  }, [seg]);
  return (
    <nav aria-label="Pestañas de la ficha" className="dv-tabbar">
      <ul ref={ul}>
        {items.map((t) => {
          const on = seg === t.id;
          return (
            <li key={t.id}>
              <Link href={t.id === "resumen" ? base : `${base}/${t.id}`} scroll={false} aria-current={on ? "page" : undefined} style={{ "--c": t.color } as React.CSSProperties}>
                <span aria-hidden="true" className="dv-tab-ic">{t.icon}</span><span>{t.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
