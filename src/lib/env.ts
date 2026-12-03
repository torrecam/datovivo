import "server-only";

/** Configuración desde variables de entorno. Nada de secretos en el repositorio. */
export const env = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, ""),
  supabaseUrl: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  resendKey: process.env.RESEND_API_KEY || "",
  emailFrom: process.env.ALERTS_FROM_EMAIL || "Powstats <alertas@example.com>",
  cronSecret: process.env.CRON_SECRET || "",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  ownerName: process.env.NEXT_PUBLIC_OWNER_NAME || "",
};

export const alertsEnabled = () => Boolean(env.supabaseUrl && env.supabaseServiceKey);
