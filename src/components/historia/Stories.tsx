"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Card } from "./cards";
import { Blobs, Count, reduced } from "./viz";
import { storyPng } from "./share";
import { muniHref } from "@/lib/place";

const DUR = 8000;
const INE = "Elaboración propia con datos extraídos del sitio web del INE: www.ine.es. El INE no participa ni patrocina este servicio.";

/** Recorrido a pantalla completa tipo Stories: barra de progreso, toque/flechas/deslizar, auto-avance opcional y pausa al mantener pulsado. */
export function Stories({ cards, code, name, by, onClose }: { cards: Card[]; code: string; name: string; by: number | null; onClose: () => void }) {
  const [i, setI] = useState(0); const [dir, setDir] = useState(1); const [auto, setAuto] = useState(true); const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false); const [info, setInfo] = useState(false); const [p, setP] = useState(0); const [msg, setMsg] = useState("");
  const frame = useRef<HTMLDivElement>(null); const t0 = useRef(0); const acc = useRef(0); const hold = useRef<number | null>(null); const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const c = cards[i]; const n = cards.length; const stop = held || paused || info || !auto || !!c.final;

  useEffect(() => { if (reduced()) setAuto(false); frame.current?.focus(); document.documentElement.style.overflow = "hidden"; return () => { document.documentElement.style.overflow = ""; }; }, []);
  const go = useCallback((d: number) => { setI((k) => { const nk = Math.max(0, Math.min(n - 1, k + d)); if (nk !== k) { setDir(d); acc.current = 0; setP(0); } return nk; }); }, [n]);
  // Progreso de la tarjeta actual (rAF; se congela en pausa y con la pestaña oculta)
  useEffect(() => {
    if (stop) return; let raf = 0; t0.current = performance.now() - acc.current;
    const tick = (now: number) => { if (document.hidden) { t0.current = now - acc.current; raf = requestAnimationFrame(tick); return; } acc.current = now - t0.current; const q = Math.min(1, acc.current / DUR); setP(q); if (q >= 1) { go(1); return; } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [stop, i, go]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input,textarea")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(1); } else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
      else if (e.key === " " && !(e.target as HTMLElement)?.closest?.("button,a")) { e.preventDefault(); setPaused((v) => !v); }
      else if (e.key === "Escape") { if (info) setInfo(false); else onClose(); } else if (e.key === "Home") go(-n); else if (e.key === "End") go(n);
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [go, info, n, onClose]);

  const interactive = (t: EventTarget | null) => !!(t as HTMLElement)?.closest?.("button,a,input,[data-noswipe]");
  const down = (e: React.PointerEvent) => { if (interactive(e.target)) return; start.current = { x: e.clientX, y: e.clientY, t: performance.now() }; hold.current = window.setTimeout(() => setHeld(true), 220); };
  const up = (e: React.PointerEvent) => {
    if (hold.current) clearTimeout(hold.current); const s = start.current; start.current = null; if (!s) return;
    if (held) { setHeld(false); return; }
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { go(dx < 0 ? 1 : -1); return; }
    if (dy > 110 && Math.abs(dy) > Math.abs(dx)) { onClose(); return; }
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); go(e.clientX - r.left < r.width * 0.3 ? -1 : 1);
  };
  const facts = cards.map((x) => x.fact).filter((x): x is { l: string; v: string } => !!x);
  const link = typeof window !== "undefined" ? `${window.location.origin}/tu-historia?m=${code}` : "";
  const png = async (share: boolean) => {
    const blob = await storyPng(`${name}${by ? `, desde ${by}` : ""}`, "Mi historia en datos", facts, link, c.bg); if (!blob) return;
    const file = new File([blob], `powstats-${code}.png`, { type: "image/png" });
    if (share && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: `${name} en datos · Powstats`, text: `Mi historia en datos: ${name}`, url: link }); return; } catch { /* cancelado */ } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setMsg("Imagen descargada"); setTimeout(() => setMsg(""), 2500);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(link); setMsg("Enlace copiado"); } catch { setMsg(link); } setTimeout(() => setMsg(""), 2500); };
  const bg = `linear-gradient(150deg, ${c.bg[0]}, ${c.bg[1]} 55%, ${c.bg[2]})`;

  return (
    <div className="dv-story-wrap" role="dialog" aria-modal="true" aria-label={`Tu historia en datos: ${name}`} style={{ "--g0": c.bg[0], "--g1": c.bg[1], "--g2": c.bg[2] } as React.CSSProperties}>
      <div className="dv-story-env" aria-hidden="true" style={{ background: bg }} />
      <button type="button" className="dv-story-side left" onClick={() => go(-1)} disabled={i === 0} aria-label="Tarjeta anterior">‹</button>
      <div ref={frame} tabIndex={-1} className="dv-story" style={{ background: bg }} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { setHeld(false); start.current = null; }} onContextMenu={(e) => e.preventDefault()}>
        <Blobs />
        <div className="dv-story-top">
          <div className="dv-story-bars" aria-hidden="true">{cards.map((x, k) => <i key={x.id}><b style={{ transform: `scaleX(${k < i ? 1 : k > i ? 0 : stop && !auto ? 1 : p})` }} /></i>)}</div>
          <div className="dv-story-ctl">
            <span className="font-display text-[15px] font-bold"><span className="opacity-100">Pow</span><span className="opacity-75">stats</span> <span className="ml-1 text-[12px] font-semibold opacity-75">{i + 1}/{n}</span></span>
            <span className="flex items-center gap-1.5">
              <button type="button" className="dv-story-btn" onClick={() => setAuto((v) => !v)} aria-pressed={auto} title="Avance automático">{auto ? "Auto" : "Manual"}</button>
              <button type="button" className="dv-story-btn" onClick={() => setPaused((v) => !v)} aria-label={paused ? "Reanudar" : "Pausar"} disabled={!auto}>{paused ? "▶" : "❚❚"}</button>
              <button type="button" className="dv-story-btn" onClick={() => setInfo((v) => !v)} aria-expanded={info} aria-label="Fuente y atribución">ℹ️</button>
              <button type="button" className="dv-story-btn" onClick={onClose} aria-label="Cerrar la historia">✕</button>
            </span>
          </div>
        </div>
        <section key={c.id} data-id={c.id} className={`dv-story-card ${dir > 0 ? "in-next" : "in-prev"}`} aria-roledescription="tarjeta" aria-label={`${i + 1} de ${n}`}>
          {c.final ? (
            <div className="flex h-full flex-col">
              <p className="dv-st-k">{c.kicker}</p>
              <h2 className="dv-st-title">Tu historia<br />en datos</h2>
              <ul className="mt-[3cqh] grid gap-[1.6cqh]" data-noswipe="">
                {facts.slice(0, 5).map((x, k) => <li key={x.l} className="dv-st-fact" style={{ animationDelay: `${120 + k * 110}ms` }}><b>{x.v}</b><span>{x.l}</span></li>)}
              </ul>
              <div className="mt-auto grid gap-2 pt-4">
                <button type="button" className="dv-story-cta" onClick={() => png(true)}>📲 Compartir imagen (9:16)</button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" className="dv-story-cta ghost" onClick={() => png(false)}>⬇︎ Descargar</button>
                  <button type="button" className="dv-story-cta ghost" onClick={copy}>🔗 Copiar enlace</button>
                </div>
                <Link href={muniHref(code, name)} className="dv-story-cta ghost">Explora más: la ficha de {name} →</Link>
                <span role="status" aria-live="polite" className="min-h-[1.2em] text-center text-[13px]">{msg}</span>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col">
              <p className="dv-st-k">{c.kicker}</p>
              {c.big ? <p className="dv-st-big"><span>{c.big.pre}<Count key={c.id} v={c.big.v} d={c.big.d ?? 0} /></span>{c.big.unit ? <small>{c.big.unit}</small> : null}</p> : null}
              {c.bigText ? <p className={`dv-st-big ${c.bigText.length > 12 ? "long" : ""}`}><span>{c.bigText}</span></p> : null}
              <p className="dv-st-line">{c.line}</p>
              {c.sub ? <p className="dv-st-sub">{c.sub}</p> : null}
              {c.viz ? <div className="dv-st-viz" data-noswipe-x="">{c.viz}</div> : <div className="flex-1" />}
            </div>
          )}
        </section>
        <p className="dv-story-src">Fuente: {c.src} · <button type="button" className="underline" onClick={() => setInfo(true)}>atribución</button></p>
        {info ? <div className="dv-story-info" role="note"><p className="font-bold">Fuente de esta tarjeta</p><p>{c.src}.</p><p className="mt-2">{INE}</p><p className="mt-2 opacity-80">Tus respuestas no salen de este navegador. Al servidor solo se le pide el municipio.</p><button type="button" className="dv-story-cta ghost mt-3" onClick={() => setInfo(false)}>Cerrar</button></div> : null}
        {held || paused ? <span className="dv-story-paused" aria-hidden="true">❚❚</span> : null}
      </div>
      <button type="button" className="dv-story-side right" onClick={() => go(1)} disabled={i === n - 1} aria-label="Tarjeta siguiente">›</button>
      <div className="sr-only" aria-live="polite">{`Tarjeta ${i + 1} de ${n}. ${c.kicker}. ${c.big ? `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: c.big.d ?? 0 }).format(c.big.v)} ${c.big.unit ?? ""}.` : c.bigText ? `${c.bigText}.` : ""} ${c.line} ${c.sub ?? ""}`}</div>
    </div>
  );
}
