// Funciones que dependen del plan. Lo básico (reservas, agenda, recordatorios,
// cambios del cliente, historial de clientes) está en todos los planes; aquí
// solo lo que se suma en Equipo y Pro. Sin dependencias de servidor: se usa
// en acciones, páginas y pruebas. Durante la prueba y en el negocio de
// ejemplo todo está incluido.

import { billingStatus, PLANS, type BillingShop, type BillingStatus, type PlanId } from "@/lib/billing";

export const PLAN_FEATURE_IDS = ["customerNotes", "gallery", "staffAccess", "staffWhatsApp", "returnReminders", "metrics", "metricsFull"] as const;
export type PlanFeature = (typeof PLAN_FEATURE_IDS)[number];

/** Cada función con su verbo (singular o plural), para el mensaje de bloqueo. */
export const FEATURE_LABELS: Record<PlanFeature, string> = {
  customerNotes: "Las notas de clientes están",
  gallery: "La galería de trabajos está",
  staffAccess: "El acceso propio para cada profesional está",
  staffWhatsApp: "El aviso por WhatsApp de cada reserva al profesional está",
  returnReminders: "El recordatorio para volver está",
  metrics: "Las métricas están",
  metricsFull: "Las métricas completas están",
};

/** Qué funciones extra incluye cada plan. Cámbialo aquí. */
export const PLAN_FEATURES: Record<PlanId, readonly PlanFeature[]> = {
  INDIVIDUAL: [],
  BASICO: [],
  EQUIPO: ["customerNotes", "gallery", "staffAccess", "staffWhatsApp", "returnReminders", "metrics"],
  PRO: PLAN_FEATURE_IDS,
};

/** Orden de los planes de menor a mayor precio. */
const PLAN_ORDER: PlanId[] = ["INDIVIDUAL", "BASICO", "EQUIPO", "PRO"];

export type FeatureShop = { plan: PlanId; status: BillingStatus };

/** Plan y estado de cobro de un negocio, para hasFeature y featureError. */
export function featureShop(shop: BillingShop, now: Date = new Date()): FeatureShop {
  return { plan: shop.plan, status: billingStatus(shop, now) };
}

/** true si el negocio puede usar la función con su plan y estado actual. */
export function hasFeature({ plan, status }: FeatureShop, feature: PlanFeature): boolean {
  if (status.state === "TRIAL" || status.state === "DEMO") return true;
  return PLAN_FEATURES[plan].includes(feature);
}

/** El plan más barato que incluye la función. */
export function minPlanFor(feature: PlanFeature): PlanId {
  return PLAN_ORDER.find((plan) => PLAN_FEATURES[plan].includes(feature)) ?? "PRO";
}

/** Mensaje para quien no tiene la función; null si la tiene. */
export function featureError(shop: FeatureShop, feature: PlanFeature): string | null {
  if (hasFeature(shop, feature)) return null;
  return `${FEATURE_LABELS[feature]} en el plan ${PLANS[minPlanFor(feature)].name} o superior. Cambie de plan en «Mi plan».`;
}
