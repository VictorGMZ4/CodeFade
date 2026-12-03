import Image from "next/image";
import { LAPTOP_IMAGE } from "./device-images";
import { BookingPhoneScreen, PanelAgendaScreen } from "./device-screens";
import "./devices.css";

// «Al servicio de su negocio»: portátil con la agenda del día del dueño y, por
// delante, el celular con la reserva del cliente, como funciona el sistema.
// Sin 3D ni JavaScript. Si se configura una imagen en device-images.ts, se usa
// la imagen. Decorativo.

export function LaptopDevice() {
  if (LAPTOP_IMAGE) {
    return (
      <Image
        className="ed-dev-duo-img"
        src={LAPTOP_IMAGE.src}
        width={LAPTOP_IMAGE.width}
        height={LAPTOP_IMAGE.height}
        alt={LAPTOP_IMAGE.alt}
        sizes="(max-width: 720px) 92vw, 46vw"
      />
    );
  }
  return (
    <div className="ed-dev-duo" aria-hidden="true">
      <div className="ed-dev-laptop">
        <div className="ed-dev-lid">
          <div className="ed-dev-display"><PanelAgendaScreen /></div>
        </div>
        <div className="ed-dev-base" />
      </div>
      <div className="ed-dev-duo-phone">
        <div className="ed-dev-phone"><BookingPhoneScreen /></div>
      </div>
    </div>
  );
}
