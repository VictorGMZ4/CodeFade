// Cálculos del medidor de ocupación del panel (arco con el «sol» de la hora).
// Sin dependencias de servidor: se usa en la página y en las pruebas.

export type DayWindow = { openMin: number; closeMin: number };
type Hours = { startMin: number; endMin: number };

/** Jornada del equipo: de la primera apertura al último cierre; null sin horario. */
export function dayWindow(hours: readonly Hours[]): DayWindow | null {
  if (hours.length === 0) return null;
  return {
    openMin: Math.min(...hours.map((h) => h.startMin)),
    closeMin: Math.max(...hours.map((h) => h.endMin)),
  };
}

/** Avance de la jornada de 0 a 1 según la hora; antes de abrir 0 y después de cerrar 1. */
export function sunProgress(nowMin: number, window: DayWindow | null): number | null {
  if (!window || window.closeMin <= window.openMin) return null;
  const ratio = (nowMin - window.openMin) / (window.closeMin - window.openMin);
  return Math.min(1, Math.max(0, ratio));
}

const CALM_BELOW = 30;
const FULL_FROM = 75;

/** Frase corta del centro del medidor. */
export function occupancyPhrase(percent: number | null): string {
  if (percent === null) return "Sin horario cargado";
  if (percent < CALM_BELOW) return `Día tranquilo: ${percent} % ocupado`;
  if (percent < FULL_FROM) return `Buen ritmo: ${percent} % ocupado`;
  return `Día lleno: ${percent} % ocupado`;
}

/** Punto del arco superior (de izquierda a derecha) para un avance de 0 a 1. */
export function arcPoint(ratio: number, { cx, cy, r }: { cx: number; cy: number; r: number }) {
  const angle = Math.PI * (1 - ratio);
  return { x: cx + Math.cos(angle) * r, y: cy - Math.sin(angle) * r };
}
