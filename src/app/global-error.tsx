"use client";

import { useEffect } from "react";

/**
 * Último recurso si falla el diseño raíz: avisa a Sentry (si está activo) y
 * muestra un mensaje con un botón para reintentar. Lleva su propio <html>.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
    void import("@sentry/nextjs").then((Sentry) => Sentry.captureException(error));
  }, [error]);

  return (
    <html lang="es">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#eef2f8", color: "#0b1b3a", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 28, margin: "0 0 12px" }}>Algo salió mal</h1>
          <p style={{ margin: "0 0 24px", lineHeight: 1.5 }}>Ya quedó registrado. Inténtalo de nuevo en un momento.</p>
          <button type="button" onClick={reset} style={{ border: 0, borderRadius: 9999, padding: "12px 24px", background: "#6fd0ff", color: "#0b1b3a", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
            Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
