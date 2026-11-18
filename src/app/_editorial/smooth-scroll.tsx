"use client";

import { useEffect } from "react";
import "lenis/dist/lenis.css";

/** Scroll suave con inercia (Lenis). Con movimiento reducido no se activa. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let destroy = () => {};
    let cancelled = false;
    void import("lenis")
      .then(({ default: Lenis }) => {
        if (cancelled) return;
        const lenis = new Lenis({ lerp: 0.09, autoRaf: true });
        destroy = () => lenis.destroy();
      })
      .catch((error: unknown) => console.error("[editorial] No se pudo activar el scroll suave", error));
    return () => {
      cancelled = true;
      destroy();
    };
  }, []);
  return null;
}
