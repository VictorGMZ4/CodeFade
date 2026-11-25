"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { useDeviceEnv } from "./screen-quad";
import "./phone.css";

// El celular 3D se descarga solo en el navegador. Sin WebGL no aparece (el
// inicio queda con su titular sobre el degradado). La descarga empieza en
// cuanto carga este archivo, no cuando se monta la escena.
const loadScene = () => import("./phone-scene");
if (typeof window !== "undefined") void loadScene().catch(() => undefined);
const PhoneScene = dynamic(loadScene, { ssr: false });

const NEAR_VIEW = "150px 0px";

/** Celular detrás del titular del inicio, con una imagen de la reserva en la pantalla. */
export function PhoneLayer() {
  const box = useRef<HTMLDivElement>(null);
  const { env, active } = useDeviceEnv(box, NEAR_VIEW, true);
  // Se muestra cuando la escena ya dibujó sus primeros fotogramas (sin tirones).
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);

  return (
    <>
      {/* Silueta mientras se descarga y prepara el 3D (solo si hay WebGL). */}
      {env && <div className="ed-ghost ed-ghost-phone" data-gone={ready ? "" : undefined} aria-hidden="true" />}
      <div ref={box} className="ed-handset" data-ready={ready ? "" : undefined} aria-hidden="true">
        {env && <PhoneScene active={active} still={env.still} mobile={env.mobile} lite={env.lite} onReady={markReady} />}
      </div>
    </>
  );
}
