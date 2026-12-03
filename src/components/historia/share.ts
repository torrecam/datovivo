"use client";
import type { Card } from "./cards";

const wrap = (x: CanvasRenderingContext2D, t: string, w: number) => { const out: string[] = []; let line = ""; for (const word of t.split(" ")) { const s = line ? `${line} ${word}` : word; if (x.measureText(s).width > w && line) { out.push(line); line = word; } else line = s; } if (line) out.push(line); return out; };

/** Imagen 1080×1920 (formato stories) con el resumen, la fuente y la mención al INE. Todo se dibuja en el navegador. */
export async function storyPng(title: string, sub: string, facts: { l: string; v: string }[], url: string, bg: Card["bg"]): Promise<Blob | null> {
  const W = 1080, H = 1920; const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d")!;
  const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, bg[0]); g.addColorStop(0.55, bg[1]); g.addColorStop(1, bg[2]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rg = x.createRadialGradient(W * 0.85, H * 0.1, 0, W * 0.85, H * 0.1, 700); rg.addColorStop(0, "rgba(255,255,255,.28)"); rg.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = rg; x.fillRect(0, 0, W, H);
  x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
  x.font = `800 54px ${font}`; x.fillText("Pow", 80, 140); const pw = x.measureText("Pow").width; x.globalAlpha = 0.8; x.fillText("stats", 80 + pw, 140); x.globalAlpha = 1;
  x.font = `700 40px ${font}`; x.globalAlpha = 0.85; x.fillText(sub, 80, 260); x.globalAlpha = 1;
  x.font = `800 96px ${font}`; let y = 380; for (const l of wrap(x, title, W - 160)) { x.fillText(l, 80, y); y += 104; }
  y += 40;
  for (const fct of facts.slice(0, 6)) {
    x.fillStyle = "rgba(255,255,255,.14)"; x.beginPath(); x.roundRect(60, y, W - 120, 168, 32); x.fill(); x.fillStyle = "#fff";
    x.font = `800 76px ${font}`; x.fillText(fct.v, 100, y + 92); x.font = `600 34px ${font}`; x.globalAlpha = 0.85; x.fillText(fct.l.length > 44 ? fct.l.slice(0, 43) + "…" : fct.l, 100, y + 142); x.globalAlpha = 1;
    y += 192;
  }
  x.font = `600 28px ${font}`; x.globalAlpha = 0.85;
  for (const [i, l] of wrap(x, "Elaboración propia con datos extraídos del sitio web del INE: www.ine.es, y de MIVAU, SEPE y Copernicus. El INE no participa ni patrocina este servicio.", W - 160).entries()) x.fillText(l, 80, H - 200 + i * 38);
  x.globalAlpha = 1; x.font = `800 36px ${font}`; x.fillText(url.replace(/^https?:\/\//, ""), 80, H - 70);
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}
