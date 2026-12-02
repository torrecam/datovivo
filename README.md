# DatoVivo

Web **sin fines comerciales** que explica, cruza y vigila estadísticas oficiales publicadas por el INE:

- **Mi inflación personal** (`/inflacion`): IPC interanual ponderado con tus propios pesos de gasto por provincia (13 grupos ECOICOP v2, tablas 76141 y 76166). Con los pesos oficiales reproduce el dato publicado (La Rioja, octubre de 2026: 4,64 % calculado frente a 4,6 % publicado).
- **Termómetro del alquiler municipal** (`/alquiler`): municipios de más de 10.000 habitantes. Índice de precios de vivienda en alquiler (59060), renta neta media por persona del Atlas de Distribución de Renta (una tabla por provincia, p. ej. 31169 para La Rioja) y % de viviendas turísticas (39366), con indicador de tensión. Logroño 2022-2024: renta +14,2 %, alquiler +5,8 %.
- **Panel por comunidad autónoma** (`/panel`, por defecto La Rioja): paro EPA (14506), IPC anual (76140) y población (56940) frente a España desde 2015.
- **Alertas por email** (`/alertas`): «nuevo dato publicado» o «umbral», con doble opt-in, consentimiento RGPD, baja en un clic (también `List-Unsubscribe` RFC 8058) y datos mínimos. Feeds RSS por serie en `/rss/<serie>` (p. ej. `/rss/paro-17`).

> Elaboración propia con datos extraídos del sitio web del INE: www.ine.es. El INE no participa ni patrocina este proyecto. Datos reutilizados según las condiciones de uso del INE (CC BY 4.0).

## Stack

Next.js 15 (App Router, TypeScript) · Tailwind CSS 4 · Recharts · Supabase (Postgres) · Resend · Vercel Cron.

Los datos se consultan **en tiempo real** a la API JSON pública del INE (`https://servicios.ine.es/wstempus/js/ES/...`, sin clave) con caché de 6 horas (`fetch` con `revalidate`). Solo se guardan en el repositorio identificadores de series y tablas (`src/data/catalog.json`), regenerables con `npm run catalog`.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # opcional: sin Supabase la web funciona y solo se desactivan las alertas
npm run dev                  # http://localhost:3000
npm run build && npm start   # producción
npm run test:ipc             # verifica el cálculo de inflación con pesos oficiales (La Rioja por defecto)
npm run catalog              # regenera src/data/catalog.json desde la API del INE
```

## Variables de entorno

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recomendada | URL pública (enlaces de emails y RSS). Si falta, en Vercel se usa `VERCEL_PROJECT_PRODUCTION_URL`. |
| `SUPABASE_URL` | Para alertas | URL del proyecto Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Para alertas | Clave *service role* (solo servidor, **secreta**). |
| `RESEND_API_KEY` | No | Envío de emails. Sin ella, los emails se escriben en el log. |
| `ALERTS_FROM_EMAIL` | Con Resend | Remitente verificado, p. ej. `DatoVivo <alertas@tu-dominio.es>`. |
| `CRON_SECRET` | Para el cron | Protege `/api/cron/alertas`. Vercel lo envía como `Authorization: Bearer …`. |
| `NEXT_PUBLIC_OWNER_NAME` | Recomendada | Titular en el aviso legal y la privacidad. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Recomendada | Contacto para ejercer derechos RGPD. |

Sin `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` todas las vistas, gráficas y feeds RSS funcionan; el formulario de alertas aparece desactivado.

## Despliegue

### 1. Supabase

1. Crea un proyecto (región UE, p. ej. Frankfurt o París).
2. Aplica la migración `supabase/migrations/20261202090000_alertas.sql`:
   - con la CLI: `supabase link --project-ref <ref>` y `supabase db push`, o
   - pegándola en *SQL Editor*.
3. Copia *Project URL* y la *service_role key* (Project Settings → API). Las tablas tienen RLS activado y sin políticas: solo el servidor accede.

### 2. Resend

1. Verifica tu dominio en Resend y crea una API key con permiso de envío.
2. Define `RESEND_API_KEY` y `ALERTS_FROM_EMAIL`.

### 3. Vercel

1. Importa el repositorio privado del proyecto (framework Next.js, sin ajustes de build).
2. Añade las variables de entorno de la tabla anterior (Production y Preview). Genera `CRON_SECRET` con `openssl rand -hex 32`.
3. Despliega. `vercel.json` registra el cron diario `20 8 * * *` (UTC) → 9:20 en invierno y 10:20 en verano (hora peninsular), después de las publicaciones del INE de las 9:00. En el plan Hobby los cron son diarios, suficiente para este uso.
4. Prueba el cron a mano:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" "https://<tu-dominio>/api/cron/alertas"
# ?day=2026-11-27 simula otro día · ?force=1 revisa todas las series
```

## Cómo funcionan las alertas

1. El usuario elige serie (paro, IPC o población de cualquier CCAA o España) y tipo; marca el consentimiento. Se guarda **solo** email, serie, condición y fecha/versión del consentimiento.
2. Se envía un email de confirmación (doble opt-in). Sin confirmar no se envía nada y se borra a los 7 días.
3. El cron consulta `PUBLICACIONFECHA_PUBLICACION` del INE (IPC = 8, EPA = 330, ECP = 610), se queda con las publicaciones de **hoy** (hora de Madrid) y revisa solo esas series si tienen alertas confirmadas.
4. Si el último periodo con valor es nuevo o revisado, avisa a «nuevo dato» y a los «umbral» que se cumplan. Nunca dos avisos del mismo periodo.
5. Cada email lleva enlace de baja (página `/alertas/baja`) y cabecera `List-Unsubscribe` (POST a `/api/alertas/baja`). La baja borra la alerta.

## Notas sobre la API del INE

- Con `nult=1` algunas series devuelven el último periodo vacío: se piden 2-3 periodos y se usa el último con valor.
- El avance del IPC solo publica el índice general nacional; la inflación personal usa el último mes con todos los grupos.
- Las tablas ADRH por provincia superan el límite de volumen de la API; se filtran con `tv=482:284048` (renta neta media por persona).
- Los cambios de base (IPC base 2025, ECOICOP v2 con 13 grupos) cortan series: se usan las tasas enlazadas que publica el INE.

## Legal

- En cada vista: «Elaboración propia con datos extraídos del sitio web del INE: www.ine.es», fecha de actualización y enlace a la tabla oficial.
- Sin logotipos ni marca del INE. Aviso de que el INE no participa ni patrocina.
- Páginas de [privacidad](src/app/privacidad/page.tsx), [aviso legal](src/app/aviso-legal/page.tsx) y [metodología](src/app/metodologia/page.tsx).
- Sin fines comerciales. Sin secretos en el repositorio.
