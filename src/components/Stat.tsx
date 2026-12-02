import { Kpi, type Delta } from "@/components/ui";

/** Cifra destacada (sistema v5): icono opcional, número grande, píldora ▲▼ y una línea de contexto. */
export function Stat({ label, value, hint, tone, icon, delta, href }: {
  label: string; value: string; hint?: string; tone?: "ok" | "warn" | "danger" | "accent"; icon?: string; delta?: Delta | null; href?: string;
}) {
  return <Kpi label={label} value={value} hint={hint} tone={tone} icon={icon} delta={delta} href={href} size="md" />;
}
