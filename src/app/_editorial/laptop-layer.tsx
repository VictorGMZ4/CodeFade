"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { LaptopScreen, SCREEN_H, SCREEN_W } from "./laptop-screen";
import { placeOnQuad, useDeviceEnv, type Quad } from "./screen-quad";
import "./laptop.css";

// El portátil 3D se descarga solo en el navegador. Sin WebGL no aparece.
const LaptopScene = dynamic(() => import("./laptop-scene"), { ssr: false });

/** La entrada arranca cuando el portátil ya entró una cuarta parte en pantalla. */
const IN_VIEW = "0px 0px -25% 0px";

/** Portátil sobre la roca, junto al título de «Al servicio de tu negocio», con la reserva funcionando en la pantalla. */
export function LaptopLayer() {
  const box = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const { env, active } = useDeviceEnv(box, IN_VIEW, false);
  // La silueta se va cuando el 3D dibujó su primer fotograma.
  const [drawn, setDrawn] = useState(false);
  const markDrawn = useCallback(() => setDrawn(true), []);

  const placeScreen = useCallback((quad: Quad, power: number) => {
    if (screen.current) placeOnQuad(screen.current, quad, SCREEN_W, SCREEN_H, power);
  }, []);

  return (
    <>
      {env && <div className="ed-ghost ed-ghost-laptop" data-gone={drawn ? "" : undefined} aria-hidden="true" />}
      <div ref={box} className="ed-laptop" data-ready={env ? "" : undefined}>
        {env && <LaptopScene active={active} still={env.still} mobile={env.mobile} lite={env.lite} onQuad={placeScreen} onReady={markDrawn} />}
        {env && (
          <div ref={screen} className="ed-laptop-screen">
            <LaptopScreen still={env.still} />
          </div>
        )}
      </div>
    </>
  );
}
