"use client";

import { DemoBooking } from "../_landing/demo-booking";
import { DEMO_SHOP } from "../_landing/demo-data";
import "../_landing/landing.css";

/** Ancho en píxeles CSS de lo que se ve en la pantalla del portátil. */
export const SCREEN_W = 1000;
/** Alto en píxeles CSS (misma proporción que la pantalla 3D, 3,72 × 2,32). */
export const SCREEN_H = 624;

/**
 * Lo que muestra la pantalla del portátil: la página de reservas de un negocio
 * de ejemplo, funcionando (la misma reserva de la portada actual).
 */
export function LaptopScreen({ still }: { still: boolean }) {
  return (
    <div className="lp ed-screen" data-still={still || undefined}>
      <div className="ed-screen-bar" aria-hidden="true">
        <span className="ed-screen-dots"><i /><i /><i /></span>
        <span className="ed-screen-url">apptuservicio.vercel.app/b/barberia-el-bigote</span>
      </div>
      <div className="ed-screen-page">
        <header className="ed-screen-shop">
          <span className="ed-screen-logo" aria-hidden="true">B</span>
          <span>
            <b>{DEMO_SHOP}</b>
            <small>Reserva de ejemplo · nada se guarda</small>
          </span>
        </header>
        <DemoBooking />
      </div>
    </div>
  );
}
