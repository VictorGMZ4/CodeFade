import Link from "next/link";
import { Card, cx } from "@/components/ui";
import { OccupancyRing, occupancyLabel, type OccupancyProps } from "./occupancy-ring";
import { agendaHref, CALENDAR_FOCUS, MONDAY_LABELS, monthGrid, monthTitle, yearMonths } from "./calendar";

export function YearView(props: OccupancyProps) {
  return (
    <section aria-label={`Calendario de ${props.day.slice(0, 4)}`}>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted" aria-label="Ocupación diaria">
        <span>Ocupación: 0 %</span>
        {[0, 25, 50, 75, 100].map(value => <OccupancyRing key={value} percent={value} small />)}
        <span>100 %</span>
        <span className="inline-flex items-center gap-1"><OccupancyRing percent={null} small />Sin horario</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {yearMonths(props.day).map(month => <MiniMonth key={month} {...props} month={month} />)}
      </div>
    </section>
  );
}

function MiniMonth({ month, today, tz, barberFilter, counts, occupancy }: OccupancyProps & { month: string }) {
  return (
    <Card className="min-w-0 p-3">
      <h2 className="mb-2 font-semibold">
        <Link href={agendaHref(month, "mes", barberFilter)} prefetch={false} className={cx("inline-flex min-h-11 items-center rounded px-1 hover:text-accent-ink", CALENDAR_FOCUS)}>{monthTitle(month, tz)}</Link>
      </h2>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {MONDAY_LABELS.map(label => <span key={label} className="pb-1 text-muted">{label}</span>)}
        {monthGrid(month, tz).map(date => {
          if (date.slice(0, 7) !== month.slice(0, 7)) return <span key={date} aria-hidden="true" />;
          const percent = occupancy[date]?.percent ?? null;
          const label = occupancyLabel(date, tz, counts[date] ?? 0, percent, date === today);
          return (
            <Link key={date} href={agendaHref(date, "dia", barberFilter)} prefetch={false} title={label} aria-label={label}
              aria-current={date === today ? "date" : undefined}
              className={cx("flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg font-medium tabular-nums hover:bg-accent-soft", CALENDAR_FOCUS,
                date === today && "bg-accent-soft")}>
              <span className={cx("w-6 rounded-full leading-4", date === today && "bg-brand font-semibold text-brand-ink")}>
                {Number(date.slice(8))}
              </span>
              <OccupancyRing percent={percent} small />
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
