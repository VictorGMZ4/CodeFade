"use client";

import { useEffect } from "react";

/** Registra el service worker de la app instalable (public/sw.js). */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error: unknown) => {
      console.error("[pwa] No se pudo registrar el service worker", error);
    });
  }, []);
  return null;
}
