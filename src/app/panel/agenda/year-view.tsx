import Link from "next/link";
import { Card, cx } from "@/components/ui";
import { formatDayLong, localToUtc } from "@/lib/time";
import { agendaHref, CALENDAR_FOCUS, MONDAY_LABELS, monthGrid, monthTitle, yearMonths, type CalendarProps, type DayCounts } from "./calendar";

const INTENSITIES = ["bg-accent-soft text-ink", "bg-accent text-ink", "bg-brand text-brand-ink", "bg-accent-ink text-white"] as const;
const INTENSITY_LABELS = ["1–2 citas", "3–4 citas", "5–7 citas", "8 o más citas"];
const intensity = (count: number) => INTENSITIES[count < 3 ? 0 : count < 5 ? 1 : count < 8 ? 2 : 3];
type YearProps = CalendarProps & { counts: DayCounts };

export function YearView(props: YearProps) {
  return (
    <section aria-label={`Calendario de ${props.day.slice(0, 4)}`}>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted" aria-label="Cantidad de citas por día">
        <span>Menos</span>
        <span title="Sin citas" className="h-4 w-4 rounded border border-line bg-surface"><span className="sr-only">Sin citas</span></span>
        {INTENSITIES.map((color, index) => <span key={color} title={INTENSITY_LABELS[index]} className={cx("h-4 w-4 rounded", color)}><span className="sr-only">{INTENSITY_LABELS[index]}</span></span>)}
        <span>Más</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {yearMonths(props.day).map(month => <MiniMonth key={month} {...props} month={month} />)}
      </div>
    </section>
  );
}

function MiniMonth({ month, today, tz, barberFilter, counts }: YearProps & { month: string }) {
  return (
    <Card className="min-w-0 p-3">
      <h2 className="mb-2 font-semibold">
        <Link href={agendaHref(month, "mes", barberFilter)} prefetch={false} className={cx("inline-flex min-h-11 items-center rounded px-1 hover:text-accent-ink", CALENDAR_FOCUS)}>{monthTitle(month, tz)}</Link>
      </h2>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {MONDAY_LABELS.map(label => <span key={label} className="pb-1 text-muted">{label}</span>)}
        {monthGrid(month, tz).map(date => {
          if (date.slice(0, 7) !== month.slice(0, 7)) return <span key={date} aria-hidden="true" />;
          const count = counts[date] ?? 0;
          const label = `${formatDayLong(localToUtc(date, 720, tz), tz)}: ${count} ${count === 1 ? "cita" : "citas"}${date === today ? ", hoy" : ""}`;
          return (
            <Link key={date} href={agendaHref(date, "dia", barberFilter)} prefetch={false} title={label} aria-label={label}
              aria-current={date === today ? "date" : undefined}
              className={cx("flex min-h-9 min-w-0 items-center justify-center rounded font-medium tabular-nums hover:underline", CALENDAR_FOCUS,
                count > 0 ? intensity(count) : "bg-surface text-muted", date === today && "ring-2 ring-accent-line ring-offset-1 ring-offset-surface")}>
              {Number(date.slice(8))}
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
