import { SHARE_SIZE, SHARE_TYPE, shareImage } from "./_og/share-image";

// Imagen al compartir el inicio (y las páginas sin imagen propia).
export const alt = "AppTuServicio: sus clientes reservan solos. Agenda online para negocios con citas.";
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

export default function Image() {
  return shareImage({ kicker: "Agenda online para negocios con citas", title: "Sus clientes reservan solos" });
}
