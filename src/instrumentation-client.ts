import { dataCollection, scrubEvent } from "@/lib/sentry-options";

// Registro de errores del navegador con Sentry. Solo se carga si existe
// NEXT_PUBLIC_SENTRY_DSN; sin ella el navegador no descarga nada de Sentry.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  void import("@sentry/nextjs").then((Sentry) => {
    Sentry.init({
      dsn,
      environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,
      dataCollection: dataCollection(),
      beforeSend: (event) => scrubEvent(event),
      tracesSampleRate: 0,
    });
  });
}
