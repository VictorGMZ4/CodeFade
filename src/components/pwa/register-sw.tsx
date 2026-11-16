"use client";

import { useEffect } from "react";

/**
 * Registra el service worker de la app instalable (public/sw.js).
 * En desarrollo no se registra (y se quita si ya estaba): los archivos de
 * /_next/static/ no cambian de nombre en desarrollo y la caché del service
 * worker serviría versiones viejas al probar en local.
 */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") {
      void navigator.serviceWorker.getRegistrations()
        .then((registrations) => Promise.all(registrations.map((r) => r.unregister())))
        .then(() => caches.keys())
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith("apptuservicio-")).map((k) => caches.delete(k))))
        .catch((error: unknown) => console.error("[pwa] No se pudo quitar el service worker de desarrollo", error));
      return;
    }
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error: unknown) => {
      console.error("[pwa] No se pudo registrar el service worker", error);
    });
  }, []);
  return null;
}
