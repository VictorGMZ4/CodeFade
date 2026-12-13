import type { PlanId } from "@/lib/billing";

import { PLAN_FEATURE_IDS, PLAN_FEATURES, type PlanFeature } from "@/lib/plan-features";

export const FEATURE_LINES: Record<PlanFeature, string[]> = {
  customerNotes: ["Notas por cliente"],
  gallery: ["Galería de trabajos"],
  returnReminders: ["Recordatorio para volver a reservar"],
  staffAccess: ["Acceso propio para cada profesional"],
  staffWhatsApp: ["Aviso por WhatsApp de cada reserva al profesional"],
  metrics: ["Métricas de hoy y de la semana"],
  metricsFull: ["Métricas completas: mes, fechas y por profesional", "Comparación con el periodo anterior"],
};

function lineasAdicionales(plan: PlanId, anterior: PlanId): string[] {
  return PLAN_FEATURE_IDS
    .filter(funcion => PLAN_FEATURES[plan].includes(funcion) && !PLAN_FEATURES[anterior].includes(funcion))
    .flatMap(funcion => FEATURE_LINES[funcion]);
}

export type PlanContent = {
  /** Para quién es el plan. */
  audience: string;
  /** Línea antes de la lista en Equipo y Pro («Todo lo de …, más:»). */
  base?: string;
  includes: string[];
};

export const PLAN_CONTENT: Record<PlanId, PlanContent> = {
  INDIVIDUAL: {
    audience: "Para quien trabaja solo",
    includes: [
      "Reservas en línea 24/7 y enlace para redes",
      "Agenda del día y citas manuales",
      "Recordatorios por WhatsApp y correo",
      "El cliente cambia o cancela solo",
      "Clientes con historial",
    ],
  },
  BASICO: {
    audience: "Para equipos pequeños",
    base: "Todo lo de Individual, más:",
    includes: ["Varios profesionales, cada uno con su horario y su agenda", ...lineasAdicionales("BASICO", "INDIVIDUAL")],
  },
  EQUIPO: {
    audience: "Para negocios con equipo",
    base: "Todo lo de Básico, más:",
    includes: lineasAdicionales("EQUIPO", "BASICO"),
  },
  PRO: {
    audience: "Para negocios que crecen",
    base: "Todo lo de Equipo, más:",
    includes: lineasAdicionales("PRO", "EQUIPO"),
  },
};
