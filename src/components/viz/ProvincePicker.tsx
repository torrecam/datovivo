"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim();

/** Buscador de provincia accesible (patrón combobox de WAI-ARIA): escribe para filtrar, sin tildes ni mayúsculas;
 *  flechas para moverte, Intro para elegir, Escape para cerrar. */
export function ProvincePicker({ options, value, onChange, label, className = "", accent, hideLabel = false, size = "md", max = 400, noun = "provincia" }: {
  options: { code: string; name: string; hint?: string }[]; value: string; onChange: (code: string) => void; label: string;
  className?: string; accent?: string; hideLabel?: boolean; size?: "md" | "lg";
  /** Máximo de opciones visibles (listas largas, p. ej. municipios). */ max?: number; noun?: string;
}) {
  const id = useId();
  const current = options.find((o) => o.code === value)?.name ?? "";
  const [q, setQ] = useState(current);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => { if (!open) setQ(current); }, [current, open]);

  const sorted = useMemo(() => [...options].sort((a, b) => a.name.localeCompare(b.name, "es")), [options]);
  const items = useMemo(() => {
    const n = norm(q);
    if (!n || q === current) return sorted.slice(0, max);
    const starts = sorted.filter((o) => norm(o.name).split(/[ /-]/).some((w) => w.startsWith(n)) || norm(o.name).startsWith(n));
    const rest = sorted.filter((o) => !starts.includes(o) && norm(o.name).includes(n));
    return [...starts, ...rest].slice(0, max);
  }, [q, sorted, current, max]);

  useEffect(() => { list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  const pick = (code: string) => { onChange(code); setOpen(false); setQ(options.find((o) => o.code === code)?.name ?? ""); };

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={`${id}-i`} className={hideLabel ? "sr-only" : "mb-1 block text-sm text-muted"}>{label}</label>
      <div className="relative">
        <input
          ref={input} id={`${id}-i`} type="text" role="combobox" aria-expanded={open} aria-controls={`${id}-l`} aria-autocomplete="list"
          aria-activedescendant={open && items[active] ? `${id}-o-${items[active].code}` : undefined}
          autoComplete="off" spellCheck={false} value={q}
          className={`dv-field pr-9 font-display font-bold ${size === "lg" ? "text-lg sm:text-2xl" : "text-base"}`}
          style={accent ? { borderColor: accent, boxShadow: `inset 4px 0 0 ${accent}` } : undefined}
          onFocus={(e) => { e.currentTarget.select(); setOpen(true); setActive(Math.max(0, sorted.findIndex((o) => o.code === value))); }}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(items.length - 1, a + 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
            else if (e.key === "Enter") { if (open && items[active]) { e.preventDefault(); pick(items[active].code); } }
            else if (e.key === "Escape") { setOpen(false); setQ(current); }
          }}
        />
        <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-faint">⌕</span>
      </div>
      {open ? (
        <ul ref={list} id={`${id}-l`} role="listbox" aria-label={label}
          className="absolute z-30 mt-1 max-h-72 w-full min-w-[14rem] overflow-auto rounded-xl border border-border bg-surface p-1 shadow-xl">
          {items.length ? items.map((o, i) => (
            <li key={o.code} id={`${id}-o-${o.code}`} role="option" aria-selected={o.code === value} data-i={i}
              onMouseDown={(e) => { e.preventDefault(); pick(o.code); }} onMouseEnter={() => setActive(i)}
              className={`cursor-pointer rounded-lg px-3 py-2 text-[15px] ${i === active ? "bg-surface-2" : ""} ${o.code === value ? "font-semibold text-accent" : ""}`}>
              {o.name}{o.hint ? <span className="ml-1 text-[13px] font-normal text-muted">· {o.hint}</span> : null}
            </li>
          )) : <li className="px-3 py-2 text-sm text-muted">{noun === "provincia" ? "Ninguna provincia" : `Ningún ${noun}`} coincide con «{q}»</li>}
        </ul>
      ) : null}
    </div>
  );
}
