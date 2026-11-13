import { db } from "@/lib/db";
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
  const appointments = await db.appointment.findMany({ where, select: { startsAt: true, status: true } });
  return { view, appointments } as const;
}

export type AgendaData = Awaited<ReturnType<typeof getAgendaData>>;
export type DayAppointment = Extract<AgendaData, { view: "dia" }>["appointments"][number];
export type WeekAppointment = Extract<AgendaData, { view: "semana" }>["appointments"][number];
