import { findAlertable } from "@/lib/series-registry";
import { getSeries, getTableInfo, REVALIDATE_SECONDS } from "@/lib/ine";
import { env } from "@/lib/env";
import { fmtValue } from "@/lib/format";

export const revalidate = 21600;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

/** Feed RSS 2.0 con los últimos datos publicados de una serie. */
export async function GET(_req: Request, { params }: { params: Promise<{ serie: string }> }) {
  const { serie } = await params;
  const s = findAlertable(serie.replace(/\.xml$/, ""));
  if (!s) return new Response("Serie no encontrada", { status: 404 });
  const [data, table] = await Promise.all([getSeries(s.cod, { nult: 24 }), getTableInfo(s.tableId)]);
  const pts = [...data.points].reverse();
  const link = `${env.siteUrl}${s.path}`;
  const items = pts
    .map((p) => `    <item>
      <title>${esc(`${s.title} · ${p.label}: ${fmtValue(p.value, s.unit)}${p.provisional ? " (provisional)" : ""}`)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="false">${esc(`${s.id}:${p.period}:${p.value}`)}</guid>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <description>${esc(`${s.title} en ${p.label}: ${fmtValue(p.value, s.unit)}. Elaboración propia con datos extraídos del sitio web del INE: www.ine.es. Tabla oficial: ${table.url}`)}</description>
    </item>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`Powstats · ${s.title}`)}</title>
    <link>${esc(link)}</link>
    <atom:link href="${esc(`${env.siteUrl}/rss/${s.id}`)}" rel="self" type="application/rss+xml" />
    <description>${esc(`Últimos datos de ${s.title}. Elaboración propia con datos extraídos del sitio web del INE: www.ine.es. El INE no participa ni patrocina este servicio. Sin fines comerciales.`)}</description>
    <language>es-ES</language>
    <ttl>${Math.round(REVALIDATE_SECONDS / 60)}</ttl>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
