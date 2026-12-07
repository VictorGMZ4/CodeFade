import { PLAN_IDS } from "@/lib/billing";
import { PLAN_FEATURE_IDS, PLAN_FEATURES } from "@/lib/plan-features";
import { FEATURE_LINES } from "./plan-content";

const BASE_FEATURES = [
  "Reservas online ilimitadas",
  "Recordatorios por WhatsApp y correo",
  "Agenda del día",
  "Clientes con historial",
  "Su enlace de reservas con logo y portada",
  "Cambios y cancelaciones por el cliente",
];

export const COMPARISON_ROWS = [
  ...BASE_FEATURES.map(label => ({ label, included: PLAN_IDS.map(() => true) })),
  ...PLAN_FEATURE_IDS.flatMap(feature =>
    FEATURE_LINES[feature].map(label => ({
      feature,
      label,
      included: PLAN_IDS.map(plan => PLAN_FEATURES[plan].includes(feature)),
    })),
  ),
];
