-- Powstats · alertas por email (doble opt-in, datos mínimos)
-- Solo el servidor (service role) accede a estas tablas. RLS activado y sin políticas públicas.


create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 254 and email = lower(email)),
  series_id text not null check (series_id ~ '^[a-z]+-[0-9]{2}$'),
  kind text not null check (kind in ('nuevo_dato', 'umbral')),
  operator text check (operator in ('<', '>')),
  threshold numeric,
  consent_at timestamptz not null,
  consent_version text not null,
  confirm_token text unique,
  confirmed_at timestamptz,
  unsubscribe_token text not null unique,
  last_notified_period text,
  last_notified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint alerts_threshold_consistency check (
    (kind = 'nuevo_dato' and operator is null and threshold is null)
    or (kind = 'umbral' and operator is not null and threshold is not null)
  )
);

comment on table public.alerts is 'Suscripciones de alerta. Solo email + serie + condición. Se borran al darse de baja.';

create unique index if not exists alerts_unique_subscription
  on public.alerts (email, series_id, kind, coalesce(operator, ''), coalesce(threshold, 0));
create index if not exists alerts_series_confirmed on public.alerts (series_id) where confirmed_at is not null;
create index if not exists alerts_pending_created on public.alerts (created_at) where confirmed_at is null;

-- Último valor visto por serie, para detectar datos nuevos o revisiones
create table if not exists public.series_state (
  series_id text primary key,
  last_period text,
  last_value numeric,
  checked_at timestamptz not null default now()
);

alter table public.alerts enable row level security;
alter table public.series_state enable row level security;

revoke all on public.alerts from anon, authenticated;
revoke all on public.series_state from anon, authenticated;
