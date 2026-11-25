import { FEATURES, featureBySlug } from "../../../_marketing/features";
import { SHARE_SIZE, SHARE_TYPE, shareImage } from "../../../_og/share-image";

export const alt = "AppTuServicio: una función de la agenda online.";
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

export function generateStaticParams() {
  return FEATURES.map((f) => ({ funcion: f.slug }));
}

export default async function Image({ params }: { params: Promise<{ funcion: string }> }) {
  const feature = featureBySlug((await params).funcion);
  if (!feature) return shareImage({ kicker: "Agenda online para negocios con citas", title: "Sus clientes reservan solos" });
  return shareImage({ kicker: `${feature.group} · ${feature.name}`, title: feature.title });
}
