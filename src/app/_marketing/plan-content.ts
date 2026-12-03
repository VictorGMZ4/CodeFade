import type { PlanId } from "@/lib/billing";

// Lo que incluye cada plan, para la página de precios y la portada. Debe
// coincidir con src/lib/plan-features.ts (qué se bloquea de verdad en la app):
// si cambias una, cambia la otra.

export type PlanContent = {
  /** Para quién es el plan. */
  audience: string;
  /** Línea antes de la lista en Equipo y Pro («Todo lo de …, más:»). */
  base?: string;
  includes: string[];
};

export const PLAN_CONTENT: Record<PlanId, PlanContent> = {
  BASICO: {
    audience: "Para quien trabaja solo",
    includes: [
      "Reservas en línea 24/7 y enlace para redes",
      "Agenda del día y citas manuales",
      "Recordatorios por WhatsApp y correo",
      "El cliente cambia o cancela solo",
      "Clientes con historial",
    ],
  },
  EQUIPO: {
    audience: "Para negocios con equipo",
    base: "Todo lo de Básico, más:",
    includes: [
      "Notas por cliente",
      "Galería de trabajos",
      "Acceso propio para cada profesional",
      "Aviso por WhatsApp de cada reserva al profesional",
      "Métricas de hoy y de la semana",
    ],
  },
  PRO: {
    audience: "Para negocios que crecen",
    base: "Todo lo de Equipo, más:",
    includes: [
      "Métricas completas: mes, fechas y por profesional",
      "Comparación con el periodo anterior",
    ],
  },
};
