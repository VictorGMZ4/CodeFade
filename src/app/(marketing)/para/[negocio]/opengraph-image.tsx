import { BUSINESSES, businessBySlug } from "../../../_marketing/businesses";
import { SHARE_SIZE, SHARE_TYPE, shareImage } from "../../../_og/share-image";

export const alt = "AppTuServicio: agenda online para su tipo de negocio.";
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

export function generateStaticParams() {
  return BUSINESSES.map((b) => ({ negocio: b.slug }));
}

export default async function Image({ params }: { params: Promise<{ negocio: string }> }) {
  const business = businessBySlug((await params).negocio);
  if (!business) return shareImage({ kicker: "Agenda online para negocios con citas", title: "Sus clientes reservan solos" });
  return shareImage({ kicker: `Agenda online para ${business.name.toLowerCase()}`, title: business.title });
}
