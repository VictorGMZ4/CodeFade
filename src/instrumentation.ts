import * as Sentry from "@sentry/nextjs";
import { dataCollection, scrubEvent } from "@/lib/sentry-options";

/**
 * Registro de errores del servidor con Sentry. Solo se activa si existe
 * SENTRY_DSN (en Vercel); sin ella no se envía nada a ningún sitio.
 * No se mandan datos personales ni enlaces privados (ver sentry-options).
 */
export async function register() {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
    dataCollection: dataCollection(),
    beforeSend: (event) => scrubEvent(event),
    // Solo errores: sin trazas de rendimiento (gasta cuota y no hace falta ahora).
    tracesSampleRate: 0,
  });
}

// Errores de páginas, acciones y rutas del servidor (Next los entrega aquí).
export const onRequestError = Sentry.captureRequestError;
