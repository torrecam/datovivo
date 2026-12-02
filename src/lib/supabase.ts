import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, alertsEnabled } from "./env";

let client: SupabaseClient | null = null;

/** Cliente de servidor con la service role key. Devuelve null si Supabase no está configurado. */
export function getSupabase(): SupabaseClient | null {
  if (!alertsEnabled()) return null;
  client ??= createClient(env.supabaseUrl, env.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
