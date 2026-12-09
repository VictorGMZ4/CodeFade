// Cuentas del resumen «Hoy» y de la línea del tiempo de la agenda. Sin
// dependencias de servidor: se usa en el panel y en las pruebas.

export type SummaryStatus = "BOOKED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
export type SummaryAppointment = { startsAt: Date; endsAt: Date; status: SummaryStatus; priceCents: number; barberId: string };
/** Horario de un profesional ese día, en minutos desde medianoche (hora del negocio). */
export type DayHours = { barberId: string; startMin: number; endMin: number };

const MINUTE = 60_000;
const DEFAULT_RANGE = { startMin: 8 * 60, endMin: 20 * 60 };

/** Minutos desde la medianoche del día (dayStart = medianoche en la zona del negocio). */
export function minuteOfDay(date: Date, dayStart: Date) {
  return Math.round((date.getTime() - dayStart.getTime()) / MINUTE);
}

export function summarizeDay(appointments: readonly SummaryAppointment[], hours: readonly DayHours[], now: Date) {
  const active = appointments.filter(a => a.status !== "CANCELLED");
  const sum = (list: readonly SummaryAppointment[]) => list.reduce((total, a) => total + a.priceCents, 0);
  const worked = active.filter(a => a.status === "BOOKED" || a.status === "COMPLETED");
  const busyMinutes = worked.reduce((total, a) => total + Math.max(0, (a.endsAt.getTime() - a.startsAt.getTime()) / MINUTE), 0);
  const available = hours.reduce((total, h) => total + Math.max(0, h.endMin - h.startMin), 0);
  const next = [...appointments]
    .filter(a => a.status === "BOOKED" && a.startsAt.getTime() >= now.getTime())
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())[0] ?? null;
  return {
    count: active.length,
    expected: sum(worked),
    collected: sum(active.filter(a => a.status === "COMPLETED")),
    completed: active.filter(a => a.status === "COMPLETED").length,
    noShow: active.filter(a => a.status === "NO_SHOW").length,
    cancelled: appointments.length - active.length,
    next,
    // Sin horario cargado no se puede medir: se muestra «—».
    occupancy: available > 0 ? Math.min(100, Math.round(busyMinutes / available * 100)) : null,
  };
}

/** Diferencia contra el mismo día de la semana anterior, como texto corto. */
export function weekDelta(current: number, lastWeek: number) {
  const diff = current - lastWeek;
  if (diff === 0) return "igual que la semana pasada";
  return `${diff > 0 ? "+" : "−"}${Math.abs(diff)} vs. la semana pasada`;
}

/**
 * Horas que abarca la línea del tiempo: del primer inicio al último fin, entre
 * horarios y citas, redondeado a horas completas. Si no hay nada, de 8 a 20.
 */
export function timelineRange(appointmentMinutes: readonly { start: number; end: number }[], hours: readonly DayHours[]) {
  const starts = [...hours.map(h => h.startMin), ...appointmentMinutes.map(a => a.start)];
  const ends = [...hours.map(h => h.endMin), ...appointmentMinutes.map(a => a.end)];
  if (!starts.length) return DEFAULT_RANGE;
  const startMin = Math.max(0, Math.floor(Math.min(...starts) / 60) * 60);
  const endMin = Math.min(24 * 60, Math.ceil(Math.max(...ends) / 60) * 60);
  return endMin - startMin >= 60 ? { startMin, endMin } : { startMin, endMin: Math.min(24 * 60, startMin + 60) };
}

/** Posición y ancho (en %) de un tramo dentro de la línea del tiempo, recortado a sus bordes. */
export function timelineSpan(start: number, end: number, range: { startMin: number; endMin: number }) {
  const total = range.endMin - range.startMin;
  const from = Math.max(range.startMin, Math.min(start, range.endMin));
  const to = Math.max(from, Math.min(end, range.endMin));
  return { left: (from - range.startMin) / total * 100, width: (to - from) / total * 100 };
}

/** Color de cada profesional en la agenda, siempre el mismo según su orden. */
export const BARBER_TONES = ["sky", "violet", "mint", "amber", "rose", "cobalt"] as const;
export function barberTone(index: number) {
  return BARBER_TONES[((index % BARBER_TONES.length) + BARBER_TONES.length) % BARBER_TONES.length];
}
