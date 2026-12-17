import { db } from "@/lib/db";
import { dayOccupancy } from "@/lib/day-occupancy";
import { addDaysToDay, localDay } from "@/lib/time";
import { calendarRange, type CalendarView } from "./calendar";

export async function getAgendaData(shopId: string, barberFilter: string | null, day: string, view: CalendarView, tz: string) {
  const { start, end } = calendarRange(day, view, tz);
  const where = { shopId, startsAt: { gte: start, lt: end }, ...(barberFilter ? { barberId: barberFilter } : {}) };
  if (view === "dia") {
    const appointments = await db.appointment.findMany({
      where, include: { customer: true, service: true, barber: true }, orderBy: { startsAt: "asc" },
    });
    return { view, appointments } as const;
  }
  if (view === "semana") {
    const appointments = await db.appointment.findMany({
      where,
      select: { startsAt: true, endsAt: true, status: true, customer: { select: { name: true } },
        service: { select: { name: true } }, barber: { select: { name: true } }, barberId: true },
      orderBy: { startsAt: "asc" },
    });
    return { view, appointments } as const;
  }
  const overlaps = { startsAt: { lt: end }, endsAt: { gt: start } };
  const [appointments, professionals] = await Promise.all([
    db.appointment.findMany({
      where: { ...where, ...overlaps, barber: { active: true } },
      select: { startsAt: true, endsAt: true, status: true, barberId: true },
    }),
    db.barber.findMany({
      where: { shopId, active: true, ...(barberFilter ? { id: barberFilter } : {}) },
      select: {
        id: true, active: true,
        workingHours: { select: { weekday: true, startMin: true, endMin: true } },
        timeOff: { where: overlaps, select: { startsAt: true, endsAt: true } },
      },
    }),
  ]);
  const days = [];
  const exclusiveEnd = localDay(end, tz);
  for (let date = localDay(start, tz); date < exclusiveEnd; date = addDaysToDay(date, 1, tz)) days.push(date);
  const occupancy = dayOccupancy(appointments, professionals, days, tz, barberFilter);
  return { view, appointments, occupancy } as const;
}

export type AgendaData = Awaited<ReturnType<typeof getAgendaData>>;
export type DayAppointment = Extract<AgendaData, { view: "dia" }>["appointments"][number];
export type WeekAppointment = Extract<AgendaData, { view: "semana" }>["appointments"][number];
