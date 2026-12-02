import "server-only";
import { getSupabase } from "./supabase";
import { env } from "./env";
import { newToken } from "./tokens";
import { sendEmail, layoutEmail, LEGAL_FOOTER } from "./email";
import { ALERTABLE, findAlertable, type AlertableSeries } from "./series-registry";
import { getLatest, getPublicationDates, tableUrl } from "./ine";
import { fmtValue, madridDay } from "./format";

export const CONSENT_VERSION = "2026-12-02";
export const CONSENT_TEXT =
  "Acepto que DatoVivo guarde mi email solo para enviarme las alertas que elija, según la política de privacidad. Puedo darme de baja en cualquier momento con un clic.";

export type SubscribeInput = {
  email: string;
  seriesId: string;
  kind: "nuevo_dato" | "umbral";
  operator?: "<" | ">";
  threshold?: number;
  consent: boolean;
};

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export function validateSubscribe(raw: Record<string, unknown>): { ok: true; value: SubscribeInput } | { ok: false; error: string } {
  const email = String(raw.email ?? "").trim().toLowerCase();
  const seriesId = String(raw.seriesId ?? "");
  const kind = raw.kind === "umbral" ? "umbral" : raw.kind === "nuevo_dato" ? "nuevo_dato" : null;
  if (!EMAIL_RE.test(email) || email.length > 254) return { ok: false, error: "Escribe un email válido." };
  if (!findAlertable(seriesId)) return { ok: false, error: "Elige una serie de la lista." };
  if (!kind) return { ok: false, error: "Elige el tipo de alerta." };
  if (raw.consent !== true && raw.consent !== "on" && raw.consent !== "true") return { ok: false, error: "Necesitamos tu consentimiento para guardar tu email." };
  if (kind === "umbral") {
    const operator = raw.operator === "<" ? "<" : raw.operator === ">" ? ">" : null;
    const threshold = Number(String(raw.threshold ?? "").replace(",", "."));
    if (!operator) return { ok: false, error: "Elige si el dato debe bajar de o superar el umbral." };
    if (!Number.isFinite(threshold) || Math.abs(threshold) > 1e9) return { ok: false, error: "El umbral debe ser un número." };
    return { ok: true, value: { email, seriesId, kind, operator, threshold, consent: true } };
  }
  return { ok: true, value: { email, seriesId, kind, consent: true } };
}

function describe(alert: { kind: string; operator?: string | null; threshold?: number | null }, s: AlertableSeries) {
  if (alert.kind === "umbral") {
    return `cuando «${s.title}» ${alert.operator === "<" ? "baje de" : "supere"} ${fmtValue(Number(alert.threshold), s.unit)}`;
  }
  return `cada vez que el INE publique un dato nuevo de «${s.title}»`;
}

const unsubUrl = (token: string) => `${env.siteUrl}/alertas/baja?token=${token}`;
/** URL para la cabecera List-Unsubscribe (RFC 8058, acepta POST). */
const oneClickUrl = (token: string) => `${env.siteUrl}/api/alertas/baja?token=${token}`;

export async function subscribe(input: SubscribeInput) {
  const sb = getSupabase();
  if (!sb) return { ok: false as const, error: "Las alertas no están activadas en este despliegue." };
  const series = findAlertable(input.seriesId)!;
  const confirmToken = newToken();
  const row = {
    email: input.email,
    series_id: input.seriesId,
    kind: input.kind,
    operator: input.kind === "umbral" ? input.operator : null,
    threshold: input.kind === "umbral" ? input.threshold : null,
    consent_at: new Date().toISOString(),
    consent_version: CONSENT_VERSION,
    confirm_token: confirmToken,
    unsubscribe_token: newToken(),
  };

  // Si ya existe la misma alerta, no revelamos si estaba confirmada: respondemos igual.
  const { data: existing } = await sb
    .from("alerts")
    .select("id, confirmed_at")
    .eq("email", row.email).eq("series_id", row.series_id).eq("kind", row.kind)
    .limit(20);
  const dup = (existing ?? []).length > 0 && input.kind === "nuevo_dato";
  if (dup) return { ok: true as const };
  // Tope de alertas por email (evita abuso y crecimiento ilimitado de la tabla)
  if ((existing ?? []).length >= 20) return { ok: true as const };

  const { error } = await sb.from("alerts").insert(row);
  if (error && !/duplicate key/i.test(error.message)) {
    console.error("[alerts] insert", error.message);
    return { ok: false as const, error: "No hemos podido guardar la alerta. Inténtalo de nuevo más tarde." };
  }
  if (error) return { ok: true as const };

  const link = `${env.siteUrl}/alertas/confirmar?token=${confirmToken}`;
  const { html, text } = layoutEmail({
    title: "Confirma tu alerta de DatoVivo",
    paragraphs: [
      `Alguien (esperamos que tú) ha pedido recibir un aviso ${describe(row, series)}.`,
      "Para activarla, confirma con el botón. Si no has sido tú, ignora este mensaje: sin confirmación no te enviaremos nada y borraremos el email en 7 días.",
    ],
    cta: { href: link, label: "Confirmar alerta" },
    footer: LEGAL_FOOTER,
  });
  await sendEmail({ to: row.email, subject: "Confirma tu alerta de DatoVivo", html, text });
  return { ok: true as const };
}

export async function confirmAlert(token: string) {
  const sb = getSupabase();
  if (!sb) return { ok: false as const, reason: "disabled" as const };
  const { data, error } = await sb
    .from("alerts")
    .update({ confirmed_at: new Date().toISOString(), confirm_token: null })
    .eq("confirm_token", token)
    .select("series_id, kind, operator, threshold, unsubscribe_token")
    .maybeSingle();
  if (error || !data) return { ok: false as const, reason: "invalid" as const };
  const s = findAlertable(data.series_id);
  return { ok: true as const, description: s ? describe(data, s) : data.series_id, unsubscribeUrl: unsubUrl(data.unsubscribe_token) };
}

export async function unsubscribe(token: string) {
  const sb = getSupabase();
  if (!sb) return { ok: false as const, reason: "disabled" as const };
  // Baja = borrado completo de la alerta (minimización de datos)
  const { data, error } = await sb.from("alerts").delete().eq("unsubscribe_token", token).select("id");
  if (error) return { ok: false as const, reason: "error" as const };
  return { ok: true as const, deleted: (data ?? []).length };
}

type AlertRow = {
  id: string; email: string; series_id: string; kind: "nuevo_dato" | "umbral";
  operator: "<" | ">" | null; threshold: number | null; unsubscribe_token: string; last_notified_period: string | null;
};

/**
 * Tarea diaria (cron de Vercel). 1) Consulta el calendario del INE y se queda con las publicaciones de hoy.
 * 2) Solo revisa las series de esas publicaciones que tengan alertas confirmadas. 3) Avisa si hay dato nuevo o se cruza un umbral.
 */
export async function runAlertsCron(opts: { force?: boolean; day?: string } = {}) {
  const today = opts.day ?? madridDay();
  const pubIds = [...new Set(ALERTABLE.map((s) => s.publicationId))];
  const publishedToday: { publicationId: number; name: string; date: string }[] = [];
  await Promise.all(
    pubIds.map(async (id) => {
      try {
        const dates = await getPublicationDates(id, 3600);
        for (const d of dates) if (d.date && madridDay(d.date) === today) publishedToday.push({ publicationId: id, name: d.name, date: d.date });
      } catch (e) {
        console.error(`[cron] calendario ${id}`, e);
      }
    }),
  );
  const activePubs = new Set(opts.force ? pubIds : publishedToday.map((p) => p.publicationId));

  const sb = getSupabase();
  if (!sb) return { day: today, publishedToday, alertsEnabled: false, checked: 0, sent: 0, note: "Supabase no configurado: alertas desactivadas." };

  // Limpieza: alertas sin confirmar de más de 7 días
  await sb.from("alerts").delete().is("confirmed_at", null).lt("created_at", new Date(Date.now() - 7 * 864e5).toISOString());

  const candidates = ALERTABLE.filter((s) => activePubs.has(s.publicationId));
  if (candidates.length === 0) return { day: today, publishedToday, alertsEnabled: true, checked: 0, sent: 0 };

  const { data: alerts, error } = await sb
    .from("alerts")
    .select("id, email, series_id, kind, operator, threshold, unsubscribe_token, last_notified_period")
    .not("confirmed_at", "is", null)
    .in("series_id", candidates.map((s) => s.id));
  if (error) throw new Error(error.message);
  const bySeries = new Map<string, AlertRow[]>();
  for (const a of (alerts ?? []) as AlertRow[]) bySeries.set(a.series_id, [...(bySeries.get(a.series_id) ?? []), a]);

  let checked = 0;
  let sent = 0;
  for (const s of candidates) {
    const list = bySeries.get(s.id);
    if (!list?.length) continue;
    checked++;
    const { latest } = await getLatest(s.cod);
    if (!latest) continue;
    const { data: state } = await sb.from("series_state").select("last_period, last_value").eq("series_id", s.id).maybeSingle();
    const isNew = !state || state.last_period !== latest.period || Number(state.last_value) !== latest.value;
    await sb.from("series_state").upsert({ series_id: s.id, last_period: latest.period, last_value: latest.value, checked_at: new Date().toISOString() });
    if (!isNew && !opts.force) continue;

    for (const a of list) {
      if (a.last_notified_period === latest.period) continue;
      const hit = a.kind === "nuevo_dato"
        || (a.kind === "umbral" && a.threshold !== null && (a.operator === "<" ? latest.value < Number(a.threshold) : latest.value > Number(a.threshold)));
      if (!hit) continue;
      const unsubscribeUrl = unsubUrl(a.unsubscribe_token);
      const valueTxt = fmtValue(latest.value, s.unit);
      const { html, text } = layoutEmail({
        title: a.kind === "umbral" ? `Umbral alcanzado: ${s.title}` : `Nuevo dato: ${s.title}`,
        paragraphs: [
          `El INE ha publicado ${latest.label}: ${valueTxt}${latest.provisional ? " (provisional)" : ""}.`,
          a.kind === "umbral" ? `Tu alerta: avisar ${describe(a, s)}.` : `Recibes este aviso porque te suscribiste ${describe(a, s)}.`,
          `Tabla oficial: ${tableUrl(s.tableId)}`,
        ],
        cta: { href: `${env.siteUrl}${s.path}`, label: "Ver en DatoVivo" },
        footer: [...LEGAL_FOOTER, `Darte de baja con un clic: <a href="${unsubscribeUrl}">${unsubscribeUrl}</a>`],
      });
      const r = await sendEmail({ to: a.email, subject: `DatoVivo · ${s.title}: ${valueTxt}`, html, text, unsubscribeUrl: oneClickUrl(a.unsubscribe_token) });
      if (r.ok) {
        sent++;
        await sb.from("alerts").update({ last_notified_period: latest.period, last_notified_at: new Date().toISOString() }).eq("id", a.id);
      }
    }
  }
  return { day: today, publishedToday, alertsEnabled: true, checked, sent, emailMode: env.resendKey ? "resend" : "log" };
}
