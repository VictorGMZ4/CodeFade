import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import { Notice } from "@/components/ui";
import { requireShop } from "@/lib/auth";
import { db } from "@/lib/db";
import { isValidDay, localDay } from "@/lib/time";
import { countByDay, parseView, type CalendarProps } from "./agenda/calendar";
import { getAgendaData, type AgendaData } from "./agenda/data";
import { DayView } from "./agenda/day-view";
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
  if (!isOwner && !barberId) return <Notice>Tu cuenta no está vinculada a ningún profesional. Pídeselo al dueño.</Notice>;
  const params = await searchParams;
  const tz = shop.timezone;
  const today = localDay(new Date(), tz);
  const day = typeof params.dia === "string" && isValidDay(params.dia) ? params.dia : today;
  const view = parseView(params.vista);
  const barberFilter = isOwner ? (typeof params.barbero === "string" ? params.barbero : null) : barberId;
  const [barbers, data, serviceCount] = await Promise.all([
    isOwner ? db.barber.findMany({ where: { shopId: shop.id, active: true }, orderBy: { createdAt: "asc" } }) : Promise.resolve([]),
    getAgendaData(shop.id, barberFilter, day, view, tz),
    view === "dia" ? db.service.count({ where: { shopId: shop.id, active: true } }) : Promise.resolve(0),
  ]);
  const calendar = { day, today, tz, barberFilter };
  return (
    <>
      {isOwner && <WhatsAppNotice names={barbers.filter(b => !b.phone).map(b => b.name)} />}
      <AgendaHeader {...calendar} view={view} />
      {view === "dia" && <DayStrip {...calendar} />}
      {isOwner && barbers.length > 1 && <BarberFilters {...calendar} view={view} barbers={barbers} />}
      {data.view === "dia" ? <DayView appointments={data.appointments} shop={shop} isOwner={isOwner} serviceCount={serviceCount} />
        : <CalendarResults {...calendar} data={data} />}
    </>
  );
}

function CalendarResults({ data, ...calendar }: CalendarProps & { data: Exclude<AgendaData, { view: "dia" }> }) {
  if (data.view === "semana") return <WeekView {...calendar} appointments={data.appointments} />;
  const counts = countByDay(data.appointments, calendar.tz);
  return data.view === "mes" ? <MonthView {...calendar} counts={counts} /> : <YearView {...calendar} counts={counts} />;
}
