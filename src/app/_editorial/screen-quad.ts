"use client";

import { useEffect, useState, type RefObject } from "react";

// Piezas comunes del celular (inicio) y del portátil (sección «Al servicio»):
// la pantalla es HTML real que se deforma encima de la pantalla 3D.

/** Esquinas de la pantalla en píxeles del lienzo: arriba-izq, arriba-der, abajo-der, abajo-izq. */
export type Quad = [number, number, number, number, number, number, number, number];

export type DeviceEnv = { still: boolean; mobile: boolean };

/**
 * Matriz CSS que lleva el rectángulo 0..W × 0..H a las cuatro esquinas dadas
 * (transformación proyectiva de un cuadrado a un cuadrilátero, Heckbert).
 */
function quadMatrix([x0, y0, x1, y1, x2, y2, x3, y3]: Quad, w: number, h: number) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = det ? (sx * dy2 - dx2 * sy) / det : 0;
  const k = det ? (dx1 * sy - sx * dy1) / det : 0;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3, f = y0;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, c, f, 0, 1];
  // Sin redondear: los coeficientes proyectivos (g, k) son diminutos y redondearlos desajusta las esquinas.
  return `matrix3d(${m.join(",")})`;
}

/**
 * Coloca el HTML de la pantalla sobre las esquinas proyectadas. Se escribe
 * directo en el estilo (cada fotograma), sin pasar por React.
 * power: 0 pantalla apagada → 1 encendida (la entrada la va subiendo).
 */
export function placeOnQuad(el: HTMLElement, quad: Quad, w: number, h: number, power: number) {
  const transform = quadMatrix(quad, w, h);
  if (transform !== el.style.transform) el.style.transform = transform;
  el.style.opacity = power.toFixed(3);
  el.style.filter = power < 1 ? `brightness(${(0.4 + power * 0.6).toFixed(3)})` : "";
  if (power > 0) el.dataset.placed = "";
  else delete el.dataset.placed;
}

function hasWebGL() {
  try {
    // Three.js ya solo funciona con WebGL 2.
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** A cuánta distancia de la pantalla se crea la escena (antes no se gasta nada). */
const MOUNT_AHEAD = "100% 0px";

/**
 * Lee el entorno (movimiento reducido, celular), si el contenedor está a la
 * vista (active) y si ya estuvo cerca alguna vez (near: para crear la escena
 * solo cuando hace falta). Sin WebGL devuelve env = null y no aparece.
 */
export function useDeviceEnv(box: RefObject<HTMLElement | null>, rootMargin: string, startActive: boolean) {
  const [env, setEnv] = useState<DeviceEnv | null>(null);
  const [active, setActive] = useState(startActive);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !hasWebGL()) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin });
    observer.observe(el);
    const ahead = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      ahead.disconnect();
    }, { rootMargin: MOUNT_AHEAD });
    ahead.observe(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setEnv({
      still: reduce.matches,
      mobile: window.matchMedia("(max-width: 720px), (pointer: coarse)").matches,
    });
    const timer = window.setTimeout(read, 0);
    // Si la persona activa «reducir movimiento» con la página abierta, se respeta.
    reduce.addEventListener("change", read);
    return () => {
      observer.disconnect();
      ahead.disconnect();
      window.clearTimeout(timer);
      reduce.removeEventListener("change", read);
    };
  }, [box, rootMargin]);

  return { env: near ? env : null, active };
}
