import type { Metadata, Viewport } from "next";
import { RegisterServiceWorker } from "@/components/pwa/register-sw";
import { siteUrl } from "@/lib/site-url";
import { displayFont, textFont } from "./_brand/font";
import "./globals.css";

export const metadata: Metadata = {
  // URL completa para la imagen al compartir (opengraph-image.tsx de cada página).
  metadataBase: siteUrl(),
  openGraph: { siteName: "AppTuServicio", locale: "es_CO", type: "website" },
  twitter: { card: "summary_large_image" },
  title: { default: "AppTuServicio · Agenda online para negocios con citas", template: "%s · AppTuServicio" },
  description: "Reservas online, agenda y recordatorios para negocios con citas.",
  applicationName: "AppTuServicio",
  icons: { apple: "/icons/apple-touch-icon.png" },
  // En iPhone, abierta desde el inicio se ve a pantalla completa; el panel ya
  // deja espacio arriba con env(safe-area-inset-top).
  appleWebApp: { capable: true, title: "AppTuServicio", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  // Solo tono claro por ahora: la barra del navegador también clara.
  themeColor: "#eef2f8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${displayFont.variable} ${textFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
