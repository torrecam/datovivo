import type { Metadata } from "next";
import { ALERTABLE, findAlertable } from "@/lib/series-registry";
import { alertsEnabled } from "@/lib/env";
import { CONSENT_TEXT } from "@/lib/alerts";
import { AlertForm } from "@/components/AlertForm";
import { getPublicationDates } from "@/lib/ine";
import { PUBLICATIONS } from "@/lib/catalog";
import { fmtDateMadrid } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Alertas por email" };

async function nextPublications() {
  const items: { name: string; date: string }[] = [];
  const now = Date.now();
  await Promise.all(
    [PUBLICATIONS.ipc, PUBLICATIONS.epa, PUBLICATIONS.poblacion].map(async (id) => {
      try {
        const d = await getPublicationDates(id);
        const next = d.filter((x) => x.date && new Date(x.date).getTime() > now).sort((a, b) => (a.date! < b.date! ? -1 : 1))[0];
        if (next?.date) items.push({ name: next.name, date: next.date });
      } catch {}
    }),
  );
  return items.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export default async function AlertasPage({ searchParams }: { searchParams: Promise<{ serie?: string }> }) {
  const { serie } = await searchParams;
  const def = findAlertable(serie ?? "")?.id ?? "paro-17";
  const series = ALERTABLE.map((s) => ({ id: s.id, title: s.title, unit: s.unit, group: s.shortTitle }));
  const upcoming = await nextPublications();

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <PageHeader href="/alertas" compact title="Alertas" highlight="por email"
          lead="Te escribimos el mismo día en que el INE publica el dato. Solo guardamos tu email y la alerta que elijas; tienes que confirmarla desde tu correo (doble confirmación) y puedes darte de baja con un clic desde cualquier aviso." />
        <div className="mt-6">
          <AlertForm series={series} enabled={alertsEnabled()} defaultSeries={def} consentText={CONSENT_TEXT} />
        </div>
      </div>
      <aside className="space-y-6">
        <section className="card p-5" aria-labelledby="cal">
          <h2 id="cal" className="font-semibold">Próximas publicaciones</h2>
          <p className="text-sm text-muted">Según el calendario oficial del INE. Revisamos las series a partir de las 9:20 (hora peninsular).</p>
          <ul className="mt-3 space-y-2 text-sm">
            {upcoming.length ? upcoming.map((u) => (
              <li key={u.name}><strong>{fmtDateMadrid(u.date)}</strong> · {u.name}</li>
            )) : <li>Calendario no disponible ahora mismo.</li>}
          </ul>
        </section>
        <section className="card p-5" aria-labelledby="rss">
          <h2 id="rss" className="font-semibold">Feeds RSS</h2>
          <p className="text-sm text-muted">Sin email: sigue cualquier serie desde tu lector RSS.</p>
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer text-accent underline">Ver los {ALERTABLE.length} feeds</summary>
            <ul className="mt-2 max-h-72 space-y-1 overflow-auto">
              {ALERTABLE.map((s) => <li key={s.id}><a className="underline" href={`/rss/${s.id}`}>{s.title}</a></li>)}
            </ul>
          </details>
        </section>
      </aside>
    </div>
  );
}
