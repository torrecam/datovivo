"use client";
import { useEffect, useRef, useState } from "react";

const PROPS = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "opacity", "fill-opacity", "stroke-opacity", "font-size", "font-weight", "font-family", "text-anchor", "dominant-baseline"];

/** Marco de las gráficas animadas: distintivo ▶, modo presentación a pantalla completa y «Imagen» (PNG con título y fuente para compartir). */
export function Stage({ title, source, color = "var(--accent)", children, className = "", hero = false }: { title: string; source: string; color?: string; children: React.ReactNode; className?: string; hero?: boolean }) {
  const ref = useRef<HTMLElement>(null); const [full, setFull] = useState(false); const [msg, setMsg] = useState("");
  useEffect(() => { const f = () => setFull(document.fullscreenElement === ref.current); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);
  const toggleFull = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await ref.current?.requestFullscreen(); } catch { setMsg("Pantalla completa no disponible"); } };
  const snap = async () => {
    const root = ref.current?.querySelector<HTMLElement>("[data-stage-body]"); if (!root) return;
    const cs = getComputedStyle(document.documentElement); const bg = cs.getPropertyValue("--bg").trim() || "#0b1220"; const text = cs.getPropertyValue("--text").trim() || "#e5e7eb"; const muted = cs.getPropertyValue("--muted").trim() || "#94a3b8";
    const svg = root.querySelector("svg"); const cnv = root.querySelector("canvas");
    const W = 1600; let img: CanvasImageSource | null = null; let iw = 0, ih = 0;
    if (cnv && (!svg || cnv.getBoundingClientRect().width >= svg.getBoundingClientRect().width)) { img = cnv; iw = cnv.width; ih = cnv.height; }
    if (svg) {
      const clone = svg.cloneNode(true) as SVGSVGElement; const src = [svg, ...svg.querySelectorAll("*")]; const dst = [clone, ...clone.querySelectorAll("*")];
      src.forEach((el, i) => { const c = getComputedStyle(el); const d = dst[i] as SVGElement; PROPS.forEach((p) => { const v = c.getPropertyValue(p); if (v) d.setAttribute(p, v); }); d.removeAttribute("class"); });
      const r = svg.getBoundingClientRect(); clone.setAttribute("width", String(r.width * 2)); clone.setAttribute("height", String(r.height * 2));
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
      const im = new Image(); await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = url; });
      if (!img) { img = im; iw = r.width * 2; ih = r.height * 2; } else { /* lienzo + capa SVG encima */ const c2 = document.createElement("canvas"); c2.width = iw; c2.height = ih; const x = c2.getContext("2d")!; x.drawImage(img, 0, 0); x.drawImage(im, 0, 0, iw, ih); img = c2; }
      URL.revokeObjectURL(url);
    }
    if (!img) return;
    const s = (W - 96) / iw; const H = Math.round(ih * s + 210);
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d")!;
    x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = text; x.font = "800 52px system-ui, sans-serif"; x.fillText(title, 48, 86);
    x.drawImage(img, 48, 120, iw * s, ih * s);
    x.fillStyle = muted; x.font = "500 24px system-ui, sans-serif"; x.fillText(`${source} · DatoVivo`, 48, H - 36);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png")); if (!blob) return;
    const file = new File([blob], `${title.toLowerCase().replace(/[^a-z0-9áéíóúñü]+/gi, "-")}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] }) && window.matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ files: [file], title }); return; } catch { /* cancelado */ } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setMsg("Imagen descargada"); setTimeout(() => setMsg(""), 2500);
  };
  return (
    <section ref={ref} className={`card dv-topline dv-stage ${hero ? "dv-hero" : ""} p-4 sm:p-5 ${className}`} style={{ "--c": color } as React.CSSProperties} aria-label={title}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display flex items-center gap-2 text-[17px] font-bold sm:text-lg"><span className="dv-anim" aria-hidden="true">▶</span>{title}</h3>
        <div className="flex items-center gap-1.5">
          <span role="status" aria-live="polite" className="text-[12px] text-muted">{msg}</span>
          <button type="button" className="dv-chip" onClick={snap} aria-label={`Descargar o compartir una imagen de «${title}»`}>📷 <span className="hidden sm:inline">Imagen</span></button>
          <button type="button" className="dv-chip" onClick={toggleFull} aria-pressed={full} aria-label={full ? "Salir de la presentación" : `Ver «${title}» a pantalla completa`}>{full ? "✕" : "⛶"} <span className="hidden sm:inline">{full ? "Salir" : "Presentación"}</span></button>
        </div>
      </div>
      <div data-stage-body="">{children}</div>
      <p className={`${full ? "mt-4 text-[13px]" : "mt-3 text-[12px]"} text-faint`}>Fuente: {source}</p>
    </section>
  );
}
