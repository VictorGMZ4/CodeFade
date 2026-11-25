/**
 * Dirección pública de la web, para las etiquetas que necesitan una URL
 * completa (imagen al compartir, enlaces canónicos). Usa APP_URL; en Vercel,
 * si falta, el dominio de producción del proyecto; en local, localhost.
 */
export function siteUrl(): URL {
  const configured = process.env.APP_URL;
  if (configured) return new URL(configured);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}
