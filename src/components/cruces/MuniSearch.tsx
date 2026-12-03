"use client";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { muniHref, setPlace } from "@/lib/place";

export type Item = { code: string; name: string; prov: string };
/** Buscador de municipio (combobox WAI-ARIA) con sugerencias desde /api/municipios; al elegir, navega a `${path}?m=`. */
/** `vista`: abre esa pantalla de la ficha (p. ej. «vivienda/comprar»). `keepTab`: dentro de la ficha, conserva la pestaña actual. */
export function MuniSearch({ current, path = "/municipio", label = "Busca tu municipio", onPick, vista, keepTab, remember = true, autoFocus = false, compact = false }: { current: string; path?: string; label?: string; onPick?: (it: Item) => void; vista?: string; keepTab?: boolean; remember?: boolean; autoFocus?: boolean; compact?: boolean }) {
  const id = useId(); const router = useRouter(); const pathname = usePathname();
  const [q, setQ] = useState(current); const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState(false); const [active, setActive] = useState(0); const [busy, setBusy] = useState(false);
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => { setQ(current); }, [current]);
  useEffect(() => {
    if (!open || q.trim().length < 2 || q === current) { setItems([]); return; }
    const t = setTimeout(async () => {
      ctrl.current?.abort(); const c = new AbortController(); ctrl.current = c; setBusy(true);
      try { const r = await fetch(`/api/municipios?q=${encodeURIComponent(q)}`, { signal: c.signal }); const j = await r.json(); setItems(j.items ?? []); setActive(0); }
      catch { /* cancelada */ } finally { setBusy(false); }
    }, 150);
    return () => clearTimeout(t);
  }, [q, open, current]);
  const pick = (it: Item) => {
    setOpen(false); setQ(it.name); if (remember) setPlace({ m: it.code, n: it.name, p: it.code.slice(0, 2) });
    if (onPick) { onPick(it); return; }
    const sub = keepTab ? (/^\/municipio\/[^/]+\/([a-z]+(?:\/[a-z]+)?)$/.exec(pathname)?.[1] ?? "") : vista && /^[a-z]+(\/[a-z]+)?$/.test(vista) ? vista : "";
    router.push(path === "/municipio" ? `${muniHref(it.code, it.name)}${sub ? `/${sub}` : ""}` : `${path}?m=${it.code}`, { scroll: path !== "/municipio" ? false : true });
  };
  return (
    <div className="relative w-full max-w-xl">
      <label htmlFor={`${id}-i`} className="mb-1 block text-sm text-muted">{label}</label>
      <input id={`${id}-i`} type="text" role="combobox" aria-expanded={open && items.length > 0} aria-controls={`${id}-l`} aria-autocomplete="list" autoFocus={autoFocus}
        aria-activedescendant={open && items[active] ? `${id}-o-${items[active].code}` : undefined} autoComplete="off" spellCheck={false}
        className={`dv-field dv-search font-display font-bold ${compact ? "text-base sm:text-lg" : "text-lg sm:text-2xl"}`}
        value={q} placeholder="Logroño, Vigo, Albacete…"
        onFocus={(e) => { e.currentTarget.select(); setOpen(true); }} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
          else if (e.key === "Enter" && items[active]) { e.preventDefault(); pick(items[active]); }
          else if (e.key === "Escape") { setOpen(false); setQ(current); }
        }} />
      <span role="status" aria-live="polite" className="sr-only">{open && q !== current && q.length >= 2 ? (busy ? "Buscando…" : `${items.length} municipios encontrados`) : ""}</span>
      {open && items.length ? (
        <ul id={`${id}-l`} role="listbox" aria-label={label} className="absolute z-30 mt-1 max-h-80 w-full overflow-auto rounded-xl border border-border bg-surface p-1 shadow-xl">
          {items.map((it, i) => (
            <li key={it.code} id={`${id}-o-${it.code}`} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); pick(it); }} onMouseEnter={() => setActive(i)}
              className={`cursor-pointer rounded-lg px-3 py-2 text-[15px] ${i === active ? "bg-surface-2" : ""}`}>
              {it.name} <span className="text-[13px] text-muted">· {it.prov}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
