import "server-only";
import { env } from "./env";

export type Email = { to: string; subject: string; text: string; html: string; unsubscribeUrl?: string };

/** Envía con Resend si hay RESEND_API_KEY; si no, lo deja en el log (modo desarrollo). */
export async function sendEmail(mail: Email): Promise<{ ok: boolean; mode: "resend" | "log"; error?: string }> {
  if (!env.resendKey) {
    console.log(`[email:log] Para: ${mail.to} | Asunto: ${mail.subject}\n${mail.text}`);
    return { ok: true, mode: "log" };
  }
  const headers: Record<string, string> = {};
  if (mail.unsubscribeUrl) {
    headers["List-Unsubscribe"] = `<${mail.unsubscribeUrl}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.emailFrom, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html, headers }),
  });
  if (!res.ok) {
    const error = await res.text();
    console.error(`[email:resend] error ${res.status}: ${error}`);
    return { ok: false, mode: "resend", error };
  }
  return { ok: true, mode: "resend" };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function layoutEmail(opts: { title: string; paragraphs: string[]; cta?: { href: string; label: string }; footer: string[] }) {
  const html = `<!doctype html><html lang="es"><body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f6f7f9;margin:0;padding:24px;color:#111827">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:24px;border:1px solid #e5e7eb">
<p style="font-weight:800;letter-spacing:-0.03em;font-size:20px;margin:0 0 12px"><span style="color:#0f766e">Pow</span><span style="color:#111827">stats</span></p>
<h1 style="font-size:20px;margin:0 0 16px">${esc(opts.title)}</h1>
${opts.paragraphs.map((p) => `<p style="line-height:1.5">${esc(p)}</p>`).join("\n")}
${opts.cta ? `<p style="margin:24px 0"><a href="${esc(opts.cta.href)}" style="background:#0f766e;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:600">${esc(opts.cta.label)}</a></p>` : ""}
<hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">
${opts.footer.map((p) => `<p style="font-size:12px;color:#4b5563;line-height:1.5">${p}</p>`).join("\n")}
</div></body></html>`;
  const text = [opts.title, "", ...opts.paragraphs, opts.cta ? `\n${opts.cta.label}: ${opts.cta.href}` : "", "", "—", ...opts.footer.map((f) => f.replace(/<[^>]+>/g, ""))].join("\n");
  return { html, text };
}

export const LEGAL_FOOTER = [
  "Elaboración propia con datos extraídos del sitio web del INE: www.ine.es. El INE no participa ni patrocina este servicio.",
  "Powstats es un proyecto sin fines comerciales.",
];
