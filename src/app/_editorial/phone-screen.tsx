"use client";

import { DemoBooking } from "../_landing/demo-booking";
import { DEMO_SHOP } from "../_landing/demo-data";
import "../_landing/landing.css";

/** Ancho en píxeles CSS de lo que se ve en la pantalla del celular. */
export const PHONE_SCREEN_W = 390;
/** Alto en píxeles CSS (misma proporción que la pantalla 3D, 2,04 × 4,39). */
export const PHONE_SCREEN_H = 839;

/** La pantalla del celular: la página de reservas de un negocio de ejemplo, funcionando. */
export function PhoneScreen({ still }: { still: boolean }) {
  return (
    <div className="lp ed-mobile" data-still={still || undefined}>
      <div className="ed-mobile-status" aria-hidden="true">
        <span>9:41</span>
        <span className="ed-mobile-island" />
        <span className="ed-mobile-icons"><i /><i /><i /></span>
      </div>
      <div className="ed-mobile-page">
        <header className="ed-screen-shop">
          <span className="ed-screen-logo" aria-hidden="true">B</span>
          <span>
            <b>{DEMO_SHOP}</b>
            <small>Reserva de ejemplo · nada se guarda</small>
          </span>
        </header>
        <DemoBooking />
      </div>
      <span className="ed-mobile-home" aria-hidden="true" />
    </div>
  );
}
