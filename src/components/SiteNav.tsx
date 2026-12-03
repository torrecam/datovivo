"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/site";

/** Menú mínimo: Explorar y la llamada a «Tu historia». Comparar, alertas y la ficha guardada siguen en el pie y en Explorar. */
export function SiteNav() {
  const path = usePathname();
  const on = (h: string) => path === h || path.startsWith(h + "/");
  const story = path.startsWith("/tu-historia");
  return (
    <nav aria-label="Principal" className="flex items-center gap-1.5">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} aria-current={on(n.href) ? "page" : undefined}
          className={`whitespace-nowrap rounded-full px-2 py-2 text-[14.5px] font-semibold no-underline sm:px-3 sm:text-[15px] ${on(n.href) ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-2 hover:text-text"}`}>{n.title}</Link>
      ))}
      {story ? null : <Link href="/tu-historia" className="inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[13.5px] font-extrabold text-white no-underline sm:gap-1.5 sm:px-3.5 sm:text-sm" style={{ background: "linear-gradient(120deg,#7c3aed,#db2777)" }}><span aria-hidden="true">✨</span> Tu historia</Link>}
    </nav>
  );
}
