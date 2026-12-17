import { addDaysToDay, localDay, localToUtc, weekdayOf } from "@/lib/time";

type Interval = { startsAt: Date; endsAt: Date };
type Appointment = Interval & { barberId: string; status: string };
type Shift = { weekday: number; startMin: number; endMin: number };
type Professional = { id: string; active: boolean; workingHours: readonly Shift[]; timeOff: readonly Interval[] };
export type DayOccupancy = { busyMin: number; availableMin: number; percent: number | null };
export type OccupancyByDay = Readonly<Record<string, DayOccupancy>>;

const MINUTE = 60_000;

// Las ausencias están ordenadas. El cursor evita descontar dos veces un solapamiento.
function availableMinutes(day: string, shift: Shift, absences: readonly Interval[], tz: string) {
  if (!absences.length) return Math.max(0, shift.endMin - shift.startMin);
  let cursor = localToUtc(day, shift.startMin, tz).getTime();
  const end = localToUtc(day, shift.endMin, tz).getTime();
  let free = 0;
  for (const absence of absences) {
    if (absence.startsAt.getTime() >= end || cursor >= end) break;
    if (absence.endsAt.getTime() <= cursor) continue;
    free += Math.max(0, absence.startsAt.getTime() - cursor);
    cursor = absence.endsAt.getTime();
  }
  return (free + Math.max(0, end - cursor)) / MINUTE;
}

export function dayOccupancy(appointments: readonly Appointment[], professionals: readonly Professional[],
  days: readonly string[], tz: string, barberFilter: string | null): OccupancyByDay {
  const team = professionals.filter(p => p.active && (!barberFilter || p.id === barberFilter))
    .map(p => ({ ...p, timeOff: [...p.timeOff].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime()) }));
  const ids = new Set(team.map(p => p.id));
  const busy = new Map<string, number>();
  for (const appointment of appointments) {
    if (!ids.has(appointment.barberId) || !["BOOKED", "COMPLETED"].includes(appointment.status)) continue;
    let day = localDay(appointment.startsAt, tz);
    let cursor = appointment.startsAt.getTime();
    const end = appointment.endsAt.getTime();
    while (cursor < end) {
      const next = addDaysToDay(day, 1, tz);
      const until = Math.min(end, localToUtc(next, 0, tz).getTime());
      busy.set(day, (busy.get(day) ?? 0) + (until - cursor) / MINUTE);
      cursor = until;
      day = next;
    }
  }

  const result: Record<string, DayOccupancy> = {};
  for (const day of days) {
    const weekday = weekdayOf(day, tz);
    let availableMin = 0;
    for (const professional of team) {
      for (const shift of professional.workingHours) {
        if (shift.weekday === weekday) availableMin += availableMinutes(day, shift, professional.timeOff, tz);
      }
    }
    const busyMin = Math.min(availableMin, busy.get(day) ?? 0);
    const percent = availableMin ? Math.min(100, Math.round(busyMin / availableMin * 100)) : null;
    result[day] = { busyMin, availableMin, percent };
  }
  return result;
}
