"use client";

import { useEffect } from "react";

// Anima una sola vez las mini pantallas de las funciones (features.tsx) cuando
// cada tarjeta entra en pantalla. Sin JavaScript, o con movimiento reducido,
// las tarjetas se ven quietas en su estado final.

/** La tarjeta cuenta como vista cuando asoma un poco por abajo. */
const IN_VIEW = { rootMargin: "0px 0px -15% 0px", threshold: 0.2 };

export function FxReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...document.querySelectorAll<HTMLElement>(".ed-fx-card")];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.fx = "in";
        observer.unobserve(entry.target);
      }
    }, IN_VIEW);
    for (const card of cards) {
      if (card.dataset.fx === "in") continue;
      card.dataset.fx = "wait";
      observer.observe(card);
    }
    return () => observer.disconnect();
  }, []);
  return null;
}
