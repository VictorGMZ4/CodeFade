import Link from "next/link";
import { Badge, Card, cx } from "@/components/ui";
import { formatDayLong, localToUtc } from "@/lib/time";
import { agendaHref, CALENDAR_FOCUS, MONDAY_LABELS, monthGrid, type CalendarProps, type DayCounts } from "./calendar";

export function MonthView({ day, today, tz, barberFilter, counts }: CalendarProps & { counts: DayCounts }) {
  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-7 border-b border-line bg-raised text-center text-xs font-semibold text-muted sm:text-sm">
        {MONDAY_LABELS.map(label => <div key={label} className="py-3">{label}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {monthGrid(day, tz).map(date => {
          const count = counts[date] ?? 0;
          const isToday = date === today;
          return (
            <Link key={date} href={agendaHref(date, "dia", barberFilter)} prefetch={false}
              aria-current={isToday ? "date" : undefined}
              aria-label={`${formatDayLong(localToUtc(date, 720, tz), tz)}: ${count} ${count === 1 ? "cita" : "citas"}${isToday ? ", hoy" : ""}`}
              className={cx("flex min-h-20 min-w-0 flex-col items-center gap-2 border-b border-r border-line px-0.5 py-2 hover:bg-accent-soft sm:min-h-28 sm:items-start sm:px-2", CALENDAR_FOCUS,
                date.slice(0, 7) !== day.slice(0, 7) && "bg-raised text-muted", isToday && "bg-accent-soft")}>
              <span className={cx("flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums", isToday && "bg-brand text-brand-ink")}>
                {Number(date.slice(8))}
              </span>
              {count > 0 && <>
                <span className="hidden max-w-full sm:block">
                  <Badge className="px-1.5! text-xs!">{count} {count === 1 ? "cita" : "citas"}</Badge>
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-accent-ink sm:hidden" aria-hidden="true">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-ink" />{count}
                </span>
              </>}
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
