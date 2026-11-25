"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { GlassPreset } from "./glass-scene";
import { isLiteDevice } from "./screen-quad";

// Carga diferida: Three.js solo se descarga en el navegador, después de que
// la página ya se ve. Sin WebGL, el texto HTML queda como está.
const GlassScene = dynamic(() => import("./glass-scene"), { ssr: false });

/** Margen para empezar a animar un poco antes de que la sección entre en pantalla. */
const NEAR_VIEW = "200px 0px";
const LOAD_DELAY_MS = 400;

function hasWebGL() {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Monta la escena de vidrio dentro de la sección marcada con data-glass-stage="…". */
export function GlassLayer({ stage }: { stage: GlassPreset }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [active, setActive] = useState(false);
  const [env, setEnv] = useState({ still: false, mobile: false, lite: false });

  useEffect(() => {
    const el = document.querySelector<HTMLElement>(`[data-glass-stage="${stage}"]`);
    if (!el || !hasWebGL()) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: NEAR_VIEW });
    observer.observe(el);
    const timer = window.setTimeout(() => {
      const mobile = window.matchMedia("(max-width: 720px), (pointer: coarse)").matches;
      setEnv({ still: window.matchMedia("(prefers-reduced-motion: reduce)").matches, mobile, lite: isLiteDevice(mobile) });
      setHost(el);
    }, LOAD_DELAY_MS);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [stage]);

  if (!host) return null;
  return createPortal(<GlassScene stage={stage} host={host} active={active} still={env.still} mobile={env.mobile} lite={env.lite} />, host);
}
