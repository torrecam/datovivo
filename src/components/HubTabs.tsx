import Link from "next/link";
import type { HubItem } from "@/lib/site";

/** Pestañas de un destino (Explorar o Comparar): enlaces a sus vistas, con la actual marcada. */
export function HubTabs({ items, current, label }: { items: HubItem[]; current: string; label: string }) {
  return (
    <nav aria-label={label} className="dv-seg mb-5">
      {items.map((i) => <Link key={i.href} href={i.href} aria-current={i.href === current ? "page" : undefined}><span aria-hidden="true">{i.icon}</span> {i.title}</Link>)}
    </nav>
  );
}
