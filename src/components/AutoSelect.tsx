"use client";
import { useRouter, usePathname } from "next/navigation";
import { useTransition, type ReactNode } from "react";

/** Selector que navega al cambiar; dentro de un <form method="get"> para funcionar también sin JavaScript. */
export function AutoSelect({ name, label, value, children }: { name: string; label: string; value: string; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  return (
    <form method="get" action={pathname} className="flex flex-wrap items-end gap-2">
      <label className="flex flex-col gap-1 text-sm font-medium">
        {label}
        <select
          name={name}
          defaultValue={value}
          onChange={(e) => start(() => router.push(`${pathname}?${name}=${encodeURIComponent(e.target.value)}`, { scroll: false }))}
          className="min-w-64 rounded-lg border border-border bg-surface px-3 py-2 text-base text-text"
        >
          {children}
        </select>
      </label>
      <noscript>
        <button type="submit" className="btn-primary">Ver</button>
      </noscript>
      <span aria-live="polite" className="text-sm text-muted">{pending ? "Cargando datos…" : ""}</span>
    </form>
  );
}
