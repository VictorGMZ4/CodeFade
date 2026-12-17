import Link from "next/link";
import { Card, cx } from "@/components/ui";
import { OccupancyRing, occupancyLabel, type OccupancyProps } from "./occupancy-ring";
import { agendaHref, CALENDAR_FOCUS, MONDAY_LABELS, monthGrid } from "./calendar";

export function MonthView({ day, today, tz, barberFilter, counts, occupancy }: OccupancyProps) {
  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-7 border-b border-line bg-raised text-center text-xs font-semibold text-muted sm:text-sm">
        {MONDAY_LABELS.map(label => <div key={label} className="py-3">{label}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {monthGrid(day, tz).map(date => {
          const percent = occupancy[date]?.percent ?? null;
          const label = occupancyLabel(date, tz, counts[date] ?? 0, percent, date === today);
          const isToday = date === today;
          return (
            <Link key={date} href={agendaHref(date, "dia", barberFilter)} prefetch={false}
              aria-current={isToday ? "date" : undefined}
              aria-label={label} title={label}
              className={cx("flex min-h-20 min-w-0 flex-col items-center gap-1 border-b border-r border-line px-0.5 py-2 hover:bg-accent-soft sm:min-h-24 sm:gap-2", CALENDAR_FOCUS,
                date.slice(0, 7) !== day.slice(0, 7) && "bg-raised text-muted opacity-60", isToday && "bg-accent-soft")}>
              <span className={cx("flex h-7 w-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums", isToday && "bg-brand text-brand-ink")}>
                {Number(date.slice(8))}
              </span>
              <OccupancyRing percent={percent} />
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
