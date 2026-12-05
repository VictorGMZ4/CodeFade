import type { MetadataRoute } from "next";

// Manifiesto de la app instalable (PWA): abre directo en el panel del negocio.
// Los íconos se generan con `node scripts/generate-pwa-icons.mjs`.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/panel",
    name: "AppTuServicio",
    short_name: "AppTuServicio",
    description: "La agenda de su negocio: citas, clientes y avisos de cada reserva.",
    lang: "es-CO",
    dir: "ltr",
    start_url: "/panel",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#eef2f8",
    theme_color: "#0b1b3a",
    categories: ["business", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Agenda de hoy", short_name: "Agenda", url: "/panel", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Nueva cita", short_name: "Nueva cita", url: "/panel/citas/nueva", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Clientes", short_name: "Clientes", url: "/panel/clientes", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
