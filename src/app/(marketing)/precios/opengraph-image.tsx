import { TRIAL_DAYS } from "@/lib/billing";
import { SHARE_SIZE, SHARE_TYPE, shareImage } from "../../_og/share-image";

export const alt = `Precios de AppTuServicio: planes claros en pesos, ${TRIAL_DAYS} días gratis.`;
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

export default function Image() {
  return shareImage({ kicker: `Precios · ${TRIAL_DAYS} días gratis`, title: "Precios claros, en pesos" });
}
