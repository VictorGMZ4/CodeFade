import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
// En los despliegues de vista previa de Vercel se usa su barra de comentarios.
const vercelToolbar = process.env.VERCEL_ENV === "preview" ? " https://vercel.live" : "";

/**
 * Política de seguridad de contenido «equilibrada»: solo se cargan scripts,
 * estilos, fuentes y conexiones de la propia app (y Sentry para los errores);
 * la app no se puede meter en un iframe ajeno y los formularios solo van a la
 * app o al checkout de Wompi. Permite los scripts en línea de Next para que
 * las páginas sigan siendo estáticas (una CSP con nonce las haría dinámicas).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${vercelToolbar}`,
  "style-src 'self' 'unsafe-inline'",
  // Fotos: Vercel Blob; blob: es la vista previa antes de subir una foto.
  `img-src 'self' data: blob: https://*.public.blob.vercel-storage.com${vercelToolbar}`,
  "font-src 'self' data:",
  // App instalable: el service worker y el manifiesto son de la propia app.
  "worker-src 'self'",
  "manifest-src 'self'",
  // Sentry: regiones de EE. UU. y de Europa.
  `connect-src 'self' https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io${isDev ? " ws: wss:" : ""}${vercelToolbar ? `${vercelToolbar} wss://ws-us3.pusher.com` : ""}`,
  vercelToolbar ? `frame-src${vercelToolbar}` : "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.wompi.co",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

// Cabeceras de seguridad para todas las rutas.
const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: { bodySizeLimit: "10mb" },
  },
  poweredByHeader: false,
  // La prueba del inicio pasó a ser la portada (15 nov).
  async redirects() {
    return [{ source: "/prueba-inicio", destination: "/", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // El service worker nunca se guarda en caché: así cada despliegue llega
      // enseguida a la app instalada.
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
