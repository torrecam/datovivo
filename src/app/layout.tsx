import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { themeScript } from "@/components/ThemeToggle";
import { Motion } from "@/components/Motion";

const heading = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-heading", display: "swap", weight: ["600", "700", "800"] });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Powstats · tu municipio en datos oficiales", template: "%s · Powstats" },
  description:
    "Busca tu municipio y mira en una ficha su vivienda, precios, trabajo, población y clima, con datos oficiales del INE, ministerios, Banco de España, SEPE, Eurostat y Copernicus. Explora España y compara. Sin fines comerciales.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://powstats.vercel.app"),
  applicationName: "Powstats",
  openGraph: { siteName: "Powstats", locale: "es_ES", type: "website", title: "Powstats · ¿Dónde vives?", description: "Una búsqueda, una ficha: vivienda, precios, trabajo, población y clima de tu municipio, con datos oficiales." },
  twitter: { card: "summary_large_image", title: "Powstats · ¿Dónde vives?", description: "Una búsqueda, una ficha: vivienda, precios, trabajo, población y clima de tu municipio, con datos oficiales." },
  appleWebApp: { capable: true, title: "Powstats", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-ES" suppressHydrationWarning className={`${heading.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="dv-body min-h-screen">
        <a href="#contenido" className="skip-link">Saltar al contenido</a>
        <SiteHeader />
        <main id="contenido" className="dv-shell py-[var(--dv-pad-y)]">{children}</main>
        <Motion />
        <SiteFooter />
      </body>
    </html>
  );
}
