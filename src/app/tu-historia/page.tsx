import type { Metadata } from "next";
import { Historia } from "@/components/historia/Historia";

export const metadata: Metadata = {
  title: "Tu historia en datos",
  description: "Cuéntanos dónde vives y en qué año naciste: te contamos tu municipio en tarjetas, de tu nacimiento a hoy, con datos oficiales. Tus respuestas no salen de tu navegador.",
  alternates: { canonical: "/tu-historia" },
};

export default function TuHistoria() {
  return <Historia />;
}
