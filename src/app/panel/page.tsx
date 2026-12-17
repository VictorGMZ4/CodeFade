import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Notice } from "@/components/ui";
import { requireShop } from "@/lib/auth";
import { db } from "@/lib/db";
import { featureShop } from "@/lib/plan-features";
import { onboarding } from "@/lib/onboarding";
import { OnboardingGuide } from "./onboarding-guide";
import { addDaysToDay, isValidDay, localDay, localToUtc, weekdayOf } from "@/lib/time";
import { countByDay, parseView, type CalendarProps } from "./agenda/calendar";
import { getAgendaData, type AgendaData } from "./agenda/data";
import { DayView } from "./agenda/day-view";
import { Timeline } from "./agenda/timeline";
import { TodaySummary } from "./agenda/today-summary";
import { MonthView } from "./agenda/month-view";
import { AgendaHeader, BarberFilters, DayStrip, WhatsAppNotice } from "./agenda/navigation";
import { WeekView } from "./agenda/week-view";
import { YearView } from "./agenda/year-view";

export const metadata: Metadata = { title: "Agenda" };

export default function AgendaPage(props: PageProps<"/panel">) {
  return <Suspense fallback={<PageSkeleton rows={5} />}><AgendaPageContent {...props} /></Suspense>;
}

async function AgendaPageContent({ searchParams }: PageProps<"/panel">) {
  const { shop, isOwner, barberId } = await requireShop();
  if (!isOwner && !barberId) return <Notice>Su cuenta no está vinculada a ningún profesional. Pídaselo al dueño.</Notice>;
  const params = await searchParams;
  const tz = shop.timezone;
  const today = localDay(new Date(), tz);
  const day = typeof params.dia === "string" && isValidDay(params.dia) ? params.dia : today;
  const view = parseView(params.vista);
  const barberFilter = isOwner ? (typeof params.barbero === "string" ? params.barbero : null) : barberId;
  const checkGuide = isOwner && shop.guideDismissedAt === null;
  const isDay = view === "dia";
  const weekday = weekdayOf(day, tz);
  // En la vista de día también se cargan los horarios y las citas del mismo día
  // de la semana pasada, para el resumen y la línea del tiempo.
  const [barbers, data, serviceCount, onlineBooking, ownBarber, lastWeekCount, stripCounts] = await Promise.all([
    isOwner ? db.barber.findMany({ where: { shopId: shop.id, active: true }, orderBy: { createdAt: "asc" }, include: { workingHours: { where: { weekday } } } }) : Promise.resolve([]),
    getAgendaData(shop.id, barberFilter, day, view, tz),
    view === "dia" || checkGuide ? db.service.count({ where: { shopId: shop.id, active: true } }) : 0,
    checkGuide && !shop.linkSharedAt
      ? db.appointment.findFirst({ where: { shopId: shop.id, source: "ONLINE" }, select: { id: true } })
      : null,
    isDay && !isOwner && barberId
      ? db.barber.findFirst({ where: { id: barberId, shopId: shop.id }, include: { workingHours: { where: { weekday } } } })
      : null,
    isDay ? lastWeekAppointments(shop.id, barberFilter, addDaysToDay(day, -7, tz), tz) : 0,
    isDay ? stripAppointments(shop.id, barberFilter, today, tz) : {},
  ]);
  const hoursBarber = barberId ?? barbers[0]?.id;
  const guide = checkGuide && onboarding({
    ...shop, features: featureShop(shop), serviceCount, barberCount: barbers.length,
    hoursHref: hoursBarber ? `/panel/equipo/${hoursBarber}` : "/panel/equipo",
    hasOnlineBooking: onlineBooking !== null,
  });
  // Al completar todo, la guía queda cerrada para siempre y deja de consultar en cada carga.
  if (guide && !guide.visible) {
    await db.shop.updateMany({ where: { id: shop.id, guideDismissedAt: null }, data: { guideDismissedAt: new Date() } });
  }
  const calendar = { day, today, tz, barberFilter };
  return (
    <>
      {guide && guide.visible && <OnboardingGuide guide={guide} url={`${process.env.APP_URL ?? ""}/b/${shop.slug}`} />}
      {isOwner && <WhatsAppNotice names={barbers.filter(b => !b.phone).map(b => b.name)} />}
      <AgendaHeader {...calendar} view={view} />
      {view === "dia" && <DayStrip {...calendar} counts={stripCounts} />}
      {isOwner && barbers.length > 1 && <BarberFilters {...calendar} view={view} barbers={barbers} />}
      {data.view === "dia" ? <>
        <DayOverview day={day} today={today} tz={tz} shop={shop} appointments={data.appointments}
          barbers={isOwner ? barbers : ownBarber ? [ownBarber] : []} barberFilter={barberFilter} lastWeekCount={lastWeekCount} />
        <DayView appointments={data.appointments} shop={shop} isOwner={isOwner} serviceCount={serviceCount}
          isToday={day === today} colorOrder={barbers.map(b => b.id)} />
      </> : <CalendarResults {...calendar} data={data} />}
    </>
  );
}

function CalendarResults({ data, ...calendar }: CalendarProps & { data: Exclude<AgendaData, { view: "dia" }> }) {
  if (data.view === "semana") return <WeekView {...calendar} appointments={data.appointments} />;
  const counts = countByDay(data.appointments, calendar.tz);
  return data.view === "mes" ? <MonthView {...calendar} counts={counts} occupancy={data.occupancy} />
    : <YearView {...calendar} counts={counts} occupancy={data.occupancy} />;
}

type OverviewBarber = { id: string; name: string; photoUrl: string | null; color: string | null; workingHours: { startMin: number; endMin: number }[] };
type OverviewProps = {
  day: string; today: string; tz: string; shop: { currency: string; timezone: string };
  appointments: Extract<AgendaData, { view: "dia" }>["appointments"];
  barbers: readonly OverviewBarber[]; barberFilter: string | null; lastWeekCount: number;
};

/** Resumen del día y línea del tiempo por profesional, arriba de la lista de citas. */
function DayOverview({ day, today, tz, shop, appointments, barbers, barberFilter, lastWeekCount }: OverviewProps) {
  const shown = barberFilter ? barbers.filter(b => b.id === barberFilter) : barbers;
  const hours = shown.flatMap(b => b.workingHours.map(h => ({ barberId: b.id, startMin: h.startMin, endMin: h.endMin })));
  const dayStart = localToUtc(day, 0, tz);
  return (
    <>
      <TodaySummary appointments={appointments} hours={hours} lastWeekCount={lastWeekCount} isToday={day === today} dayStart={dayStart} shop={shop} />
      {shown.length > 0 && <Timeline barbers={shown} colorOrder={barbers.map(b => b.id)} appointments={appointments}
        hours={hours} dayStart={dayStart} isToday={day === today} timezone={tz} />}
    </>
  );
}

/** Citas por día de la franja de días (3 antes de hoy y 10 después), para sus puntos. */
async function stripAppointments(shopId: string, barberFilter: string | null, today: string, tz: string) {
  const appointments = await db.appointment.findMany({
    where: {
      shopId, ...(barberFilter ? { barberId: barberFilter } : {}),
      startsAt: { gte: localToUtc(addDaysToDay(today, -3, tz), 0, tz), lt: localToUtc(addDaysToDay(today, 11, tz), 0, tz) },
    },
    select: { startsAt: true, status: true },
  });
  return countByDay(appointments, tz);
}

/** Citas no canceladas del mismo día de la semana pasada, para comparar. */
function lastWeekAppointments(shopId: string, barberFilter: string | null, day: string, tz: string) {
  return db.appointment.count({
    where: {
      shopId, status: { not: "CANCELLED" }, ...(barberFilter ? { barberId: barberFilter } : {}),
      startsAt: { gte: localToUtc(day, 0, tz), lt: localToUtc(addDaysToDay(day, 1, tz), 0, tz) },
    },
  });
}
