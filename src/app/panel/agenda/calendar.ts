import { addDaysToDay, formatDayLong, inZone, localDay, localToUtc, weekdayOf } from "@/lib/time";

export type CalendarView = "dia" | "semana" | "mes" | "ano";
export type DayCounts = Readonly<Record<string, number>>;
export type CalendarProps = { day: string; today: string; tz: string; barberFilter: string | null };
export const VIEW_LABELS = { dia: "Día", semana: "Semana", mes: "Mes", ano: "Año" } as const;
export const MONDAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;
export const CALENDAR_FOCUS = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-line";

export function parseView(value: unknown): CalendarView {
  return value === "semana" || value === "mes" || value === "ano" ? value : "dia";
}

export function weekStart(day: string, tz: string) {
  return addDaysToDay(day, -((weekdayOf(day, tz) + 6) % 7), tz);
}

function shiftedMonth(day: string, offset: number) {
  const index = Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1 + offset;
  return `${String(Math.floor(index / 12)).padStart(4, "0")}-${String(index % 12 + 1).padStart(2, "0")}-01`;
}

export function monthGrid(day: string, tz: string) {
  const first = `${day.slice(0, 7)}-01`;
  const start = weekStart(first, tz);
  const last = addDaysToDay(shiftedMonth(first, 1), -1, tz);
  const cells = Math.max(35, Math.ceil((((weekdayOf(first, tz) + 6) % 7) + Number(last.slice(8))) / 7) * 7);
  return Array.from({ length: cells }, (_, i) => addDaysToDay(start, i, tz));
}

export function yearMonths(day: string) {
  return Array.from({ length: 12 }, (_, i) => `${day.slice(0, 4)}-${String(i + 1).padStart(2, "0")}-01`);
}

export function countByDay(appointments: readonly { startsAt: Date; status: string }[], tz: string): DayCounts {
  return appointments.reduce<Record<string, number>>((counts, appointment) => {
    if (appointment.status === "CANCELLED") return counts;
    const day = localDay(appointment.startsAt, tz);
    return { ...counts, [day]: (counts[day] ?? 0) + 1 };
  }, {});
}

export function moveAnchor(day: string, view: CalendarView, step: number, tz: string) {
  if (view === "dia" || view === "semana") return addDaysToDay(day, step * (view === "dia" ? 1 : 7), tz);
  const first = shiftedMonth(day, step * (view === "mes" ? 1 : 12));
  const last = addDaysToDay(shiftedMonth(first, 1), -1, tz);
  return addDaysToDay(first, Math.min(Number(day.slice(8)), Number(last.slice(8))) - 1, tz);
}

export function calendarRange(day: string, view: CalendarView, tz: string) {
  const grid = view === "mes" ? monthGrid(day, tz) : [];
  const start = view === "ano" ? `${day.slice(0, 4)}-01-01`
    : view === "mes" ? grid[0] : view === "semana" ? weekStart(day, tz) : day;
  const end = view === "ano" ? shiftedMonth(start, 12)
    : view === "mes" ? addDaysToDay(grid[grid.length - 1], 1, tz)
      : addDaysToDay(start, view === "semana" ? 7 : 1, tz);
  return { start: localToUtc(start, 0, tz), end: localToUtc(end, 0, tz) };
}

export function agendaHref(day: string, view: CalendarView, barberFilter: string | null) {
  return `/panel?${new URLSearchParams({ dia: day, vista: view, ...(barberFilter ? { barbero: barberFilter } : {}) })}`;
}

export function monthTitle(day: string, tz: string) {
  const text = inZone(localToUtc(day, 720, tz), tz).toLocaleDateString("es-CO", { month: "long", year: "numeric", timeZone: tz });
  return text[0].toUpperCase() + text.slice(1).replace(" de ", " ");
}

export function calendarTitle(day: string, view: CalendarView, tz: string) {
  if (view === "dia") return formatDayLong(localToUtc(day, 0, tz), tz);
  if (view === "ano") return day.slice(0, 4);
  if (view === "mes") return monthTitle(day, tz);
  const first = weekStart(day, tz);
  const last = addDaysToDay(first, 6, tz);
  const short = (value: string, year: boolean) => inZone(localToUtc(value, 720, tz), tz)
    .toLocaleDateString("es-CO", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: tz });
  return `${first.slice(0, 7) === last.slice(0, 7) ? Number(first.slice(8)) : short(first, first.slice(0, 4) !== last.slice(0, 4))} - ${short(last, true)}`;
}

export function daySlots<T extends { startsAt: Date; endsAt: Date }>(appointments: readonly T[], day: string, tz: string) {
  const start = localToUtc(day, 0, tz);
  const end = localToUtc(addDaysToDay(day, 1, tz), 0, tz);
  const minutes = (date: Date) => {
    const local = inZone(date, tz);
    return local.getHours() * 60 + local.getMinutes();
  };
  return appointments.filter(a => a.startsAt < end && a.endsAt > start).map(appointment => ({
    appointment,
    start: appointment.startsAt < start ? 0 : minutes(appointment.startsAt),
    end: appointment.endsAt >= end ? 1440 : minutes(appointment.endsAt),
  }));
}

export function hourRange(slots: readonly { start: number; end: number }[]) {
  if (!slots.length) return { start: 480, end: 1200 };
  const start = Math.floor(slots.reduce((min, slot) => Math.min(min, slot.start), 1440) / 60) * 60;
  const end = Math.ceil(slots.reduce((max, slot) => Math.max(max, slot.end), 0) / 60) * 60;
  return { start, end: Math.max(start + 60, end) };
}

/** Reutiliza columnas libres; incluye canceladas para no tapar su reemplazo. */
export function layoutSlots<T extends { start: number; end: number }>(slots: readonly T[]) {
  const placed = [...slots].sort((a, b) => a.start - b.start).reduce((state, slot) => {
    const available = state.ends.findIndex(end => end <= slot.start);
    const column = available === -1 ? state.ends.length : available;
    const ends = available === -1 ? [...state.ends, slot.end]
      : state.ends.map((end, index) => index === column ? slot.end : end);
    return { ends, slots: [...state.slots, { ...slot, column }] };
  }, { ends: [] as number[], slots: [] as (T & { column: number })[] });
  return { slots: placed.slots, columns: Math.max(1, placed.ends.length) };
}
