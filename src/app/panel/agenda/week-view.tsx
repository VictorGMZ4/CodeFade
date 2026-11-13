import Link from "next/link";
import { Card, cx } from "@/components/ui";
import { addDaysToDay, formatDayLong, formatDayShort, formatTime, localToUtc, minutesToHHMM } from "@/lib/time";
import { agendaHref, CALENDAR_FOCUS, daySlots, hourRange, layoutSlots, MONDAY_LABELS, weekStart, type CalendarProps } from "./calendar";
import type { WeekAppointment } from "./data";

type WeekProps = CalendarProps & { appointments: readonly WeekAppointment[] };
type Slot = ReturnType<typeof daySlots<WeekAppointment>>[number];
type DayColumn = { day: string; slots: Slot[] };
const PIXELS_PER_MINUTE = 1.5;

export function WeekView(props: WeekProps) {
  const start = weekStart(props.day, props.tz);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = addDaysToDay(start, i, props.tz);
    return { day, slots: daySlots(props.appointments, day, props.tz) };
  });
  return <><WeekList {...props} days={days} /><WeekGrid {...props} days={days} /></>;
}

function WeekList({ days, tz, today, barberFilter }: CalendarProps & { days: DayColumn[] }) {
  return (
    <div className="grid gap-3 md:hidden">
      {days.map(({ day, slots }) => (
        <Card key={day} className="min-w-0 p-3">
          <h2 className="mb-2 font-semibold">
            <Link href={agendaHref(day, "dia", barberFilter)} aria-current={day === today ? "date" : undefined}
              className={cx("flex min-h-11 items-center gap-2 rounded capitalize", CALENDAR_FOCUS, day === today && "text-accent-ink")}>
              {formatDayShort(localToUtc(day, 720, tz), tz)}{day === today && <span className="rounded-full bg-brand px-2 py-0.5 text-xs text-brand-ink">Hoy</span>}
            </Link>
          </h2>
          {slots.length === 0 ? <p className="text-sm text-muted">Sin citas</p> : (
            <ul className="divide-y divide-line">
              {slots.map(({ appointment: a }, index) => (
                <li key={index}>
                  <Link href={agendaHref(day, "dia", barberFilter)} className={cx("grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded py-3 text-sm", CALENDAR_FOCUS, a.status === "CANCELLED" && "opacity-60")}>
                    <span className="font-semibold tabular-nums">{formatTime(a.startsAt, tz)}</span>
                    <span className="min-w-0"><span className="block truncate font-semibold">{a.customer.name}</span>
                      <span className="block truncate text-muted">{a.service.name} · {a.barber.name}</span>
                      {a.status === "CANCELLED" && <span className="text-xs text-muted">Cancelada</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ))}
    </div>
  );
}

function WeekGrid({ days, tz, today, barberFilter }: CalendarProps & { days: DayColumn[] }) {
  const range = hourRange(days.flatMap(day => day.slots));
  const hours = Array.from({ length: (range.end - range.start) / 60 + 1 }, (_, i) => range.start + i * 60);
  const height = (range.end - range.start) * PIXELS_PER_MINUTE;
  return (
    <Card className="hidden min-w-0 p-2 pb-6 md:block">
      <div className="grid grid-cols-[3rem_repeat(7,minmax(0,1fr))]">
        <span className="self-center text-xs text-muted">Hora</span>
        {days.map(({ day }, index) => (
          <Link key={day} href={agendaHref(day, "dia", barberFilter)} aria-current={day === today ? "date" : undefined}
            className={cx("mb-3 rounded-lg py-2 text-center text-sm", CALENDAR_FOCUS, day === today && "bg-brand font-semibold text-brand-ink")}>
            <span className="block text-xs">{MONDAY_LABELS[index]}</span>{Number(day.slice(8))}
          </Link>
        ))}
        <div className="relative" style={{ height }}>
          {hours.map(hour => <span key={hour} className="absolute left-0 text-[11px] leading-none text-muted tabular-nums" style={{ top: (hour - range.start) * PIXELS_PER_MINUTE }}>{minutesToHHMM(hour)}</span>)}
        </div>
        {days.map(column => <WeekColumn key={column.day} {...column} tz={tz} barberFilter={barberFilter} range={range} hours={hours} height={height} />)}
      </div>
    </Card>
  );
}

function WeekColumn({ day, slots, range, hours, height, tz, barberFilter }: DayColumn & {
  range: { start: number; end: number }; hours: number[]; height: number; tz: string; barberFilter: string | null;
}) {
  const layout = layoutSlots(slots);
  return (
    <div className="relative min-w-0 border-l border-line" style={{ height }}>
      {hours.map(hour => <div key={hour} aria-hidden="true" className="absolute inset-x-0 border-t border-line" style={{ top: (hour - range.start) * PIXELS_PER_MINUTE }} />)}
      {layout.slots.map((slot, index) => <WeekBlock key={index} slot={slot} day={day} tz={tz} barberFilter={barberFilter}
        start={range.start} column={slot.column} columns={layout.columns} />)}
    </div>
  );
}

function WeekBlock({ slot, day, tz, barberFilter, start, column, columns }: {
  slot: Slot; day: string; tz: string; barberFilter: string | null; start: number; column: number; columns: number;
}) {
  const a = slot.appointment;
  const time = `${formatTime(a.startsAt, tz)}–${formatTime(a.endsAt, tz)}`;
  const label = `${formatDayLong(localToUtc(day, 720, tz), tz)}, ${time}, ${a.customer.name}, ${a.service.name}, ${a.barber.name}${a.status === "CANCELLED" ? ", cancelada" : ""}`;
  return (
    <Link href={agendaHref(day, "dia", barberFilter)} title={label} aria-label={label}
      className={cx("absolute overflow-hidden rounded-md border border-accent-line/30 bg-accent-soft px-1 py-0.5 text-[11px] leading-tight text-accent-ink hover:z-10 hover:bg-accent", CALENDAR_FOCUS,
        a.status === "CANCELLED" && "opacity-50")}
      style={{ top: (slot.start - start) * PIXELS_PER_MINUTE, height: (slot.end - slot.start) * PIXELS_PER_MINUTE,
        left: `${column * 100 / columns}%`, width: `${100 / columns}%` }}>
      <span className="block truncate font-semibold tabular-nums">{time}</span>
      <span className="block truncate font-semibold">{a.customer.name}</span>
      <span className="block truncate">{a.service.name}</span>
      <span className="block truncate text-muted">{a.barber.name}</span>
      {a.status === "CANCELLED" && <span className="block truncate">Cancelada</span>}
    </Link>
  );
}
