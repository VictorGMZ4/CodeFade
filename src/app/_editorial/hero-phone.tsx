import Image from "next/image";
import { PHONE_IMAGE } from "./device-images";
import { BookingPhoneScreen } from "./device-screens";
import "./devices.css";
import "./phone.css";

// Celular del inicio, detrás del titular: inclinado, con la reserva de la app
// funcionando (se marca la hora y llega la confirmación). Si se configura una
// imagen en device-images.ts, se usa la imagen. Decorativo.

export function HeroPhone() {
  return (
    <div className="ed-handset" aria-hidden="true">
      {PHONE_IMAGE ? (
        <Image
          className="ed-dev-hero-img"
          src={PHONE_IMAGE.src}
          width={PHONE_IMAGE.width}
          height={PHONE_IMAGE.height}
          alt=""
          preload
          sizes="(max-width: 720px) 52vw, 320px"
        />
      ) : (
        <div className="ed-dev-hero-phone">
          <div className="ed-dev-phone"><BookingPhoneScreen /></div>
        </div>
      )}
    </div>
  );
}
