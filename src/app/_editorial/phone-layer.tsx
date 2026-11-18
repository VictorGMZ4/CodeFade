"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef } from "react";
import { PHONE_SCREEN_H, PHONE_SCREEN_W, PhoneScreen } from "./phone-screen";
import { placeOnQuad, useDeviceEnv, type Quad } from "./screen-quad";
import "./phone.css";

// El celular 3D se descarga solo en el navegador. Sin WebGL no aparece (el
// inicio queda con su titular sobre el degradado).
const PhoneScene = dynamic(() => import("./phone-scene"), { ssr: false });

const NEAR_VIEW = "150px 0px";

/** Celular detrás del titular del inicio, con la reserva funcionando en la pantalla. */
export function PhoneLayer() {
  const box = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const { env, active } = useDeviceEnv(box, NEAR_VIEW, true);

  const placeScreen = useCallback((quad: Quad, power: number) => {
    if (screen.current) placeOnQuad(screen.current, quad, PHONE_SCREEN_W, PHONE_SCREEN_H, power);
  }, []);

  return (
    <div ref={box} className="ed-handset" data-ready={env ? "" : undefined}>
      {env && <PhoneScene active={active} still={env.still} mobile={env.mobile} onQuad={placeScreen} />}
      {env && (
        <div ref={screen} className="ed-handset-screen">
          <PhoneScreen still={env.still} />
        </div>
      )}
    </div>
  );
}
