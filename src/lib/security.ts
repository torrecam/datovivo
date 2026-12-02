import "server-only";
import { timingSafeEqual, createHash } from "node:crypto";

/** Comparación en tiempo constante de dos cadenas (se comparan los hashes para igualar longitudes). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** IP del cliente. En Vercel, x-forwarded-for / x-real-ip los fija la plataforma (no son falsificables por el cliente). */
export function clientIp(req: Request): string {
  const h = req.headers;
  const xff = h.get("x-vercel-forwarded-for") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for") ?? "";
  return xff.split(",")[0]?.trim().slice(0, 64) || "desconocida";
}

type Bucket = { n: number; reset: number };
const buckets = new Map<string, Bucket>();

/**
 * Limitador de ritmo en memoria (best effort: cada instancia serverless lleva el suyo).
 * Devuelve true si la petición se permite. Complementa, no sustituye, al Firewall de Vercel.
 */
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  b.n++;
  return b.n <= max;
}
