import { hasFeature, type FeatureShop } from "@/lib/plan-features";

type GuideData = {
  serviceCount: number;
  barberCount: number;
  features: FeatureShop;
  hoursHref: string;
  hoursReviewedAt: Date | null;
  linkSharedAt: Date | null;
  guideDismissedAt: Date | null;
  logoUrl: string | null;
  hasOnlineBooking: boolean;
};

export function onboarding(data: GuideData) {
  const steps = [
    { id: "services", label: "Añada sus servicios", href: "/panel/servicios", done: data.serviceCount > 0 },
    { id: "hours", label: "Revise su horario", href: data.hoursHref, done: data.hoursReviewedAt !== null },
    { id: "logo", label: "Suba su logo", href: "/panel/ajustes", done: data.logoUrl !== null },
    { id: "share", label: "Comparta su enlace de reservas", href: null, done: data.linkSharedAt !== null || data.hasOnlineBooking },
  ];
  const total = steps.length;
  const completed = steps.filter(step => step.done).length;
  if (hasFeature(data.features, "staffAccess")) {
    steps.push({ id: "team", label: "Añada a su equipo (opcional)", href: "/panel/equipo", done: data.barberCount > 1 });
  }
  return { steps, total, completed, visible: data.guideDismissedAt === null && completed < total };
}
