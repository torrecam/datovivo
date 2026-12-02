"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type NavItem = { href: string; label: string };

export function NavLinks({ groups }: { groups: { label: string; items: NavItem[] }[] }) {
  const path = usePathname();
  const ref = useRef<HTMLUListElement>(null);
  // en móvil el menú se desplaza en horizontal: deja visible la sección actual
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const nav = el?.closest("nav");
    if (el && nav && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = el.offsetLeft - nav.clientWidth / 2 + el.clientWidth / 2;
  }, [path]);
  return (
    <ul ref={ref} className="flex items-center gap-1 whitespace-nowrap text-sm">
      {groups.map((g, gi) => (
        <li key={g.label} className="flex items-center gap-1">
          {gi > 0 ? <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" /> : null}
          <ul className="flex gap-1" aria-label={g.label}>
            {g.items.map((n) => {
              const on = path === n.href || path.startsWith(n.href + "/");
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={on ? "page" : undefined}
                    className={`block rounded-full px-3 py-2 no-underline ${on ? "bg-text font-semibold text-bg" : "text-text hover:bg-surface-2"}`}>
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}
