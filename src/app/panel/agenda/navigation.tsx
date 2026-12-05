import Link from "next/link";
import { Notice, buttonClass, cx } from "@/components/ui";
import { addDaysToDay, inZone, localToUtc } from "@/lib/time";
import { agendaHref, calendarTitle, CALENDAR_FOCUS, type CalendarProps, type CalendarView } from "./calendar";
import { ViewSwitcher } from "./view-switcher";

type NavigationProps = CalendarProps & { view: CalendarView };

export function AgendaHeader(props: NavigationProps) {
  const { day, today, view, tz, barberFilter } = props;
  const newAppointment = `/panel/citas/nueva?${new URLSearchParams({ dia: day, ...(barberFilter ? { barbero: barberFilter } : {}) })}`;
  return (
    <header className="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-muted">{view === "dia" ? day === today ? "Hoy" : day === addDaysToDay(today, 1, tz) ? "Mañana" : "\u00a0" : "Agenda"}</p>
        <h1 className="brand-display brand-display-lg break-words">{calendarTitle(day, view, tz)}</h1>
        <div className="mt-3"><ViewSwitcher {...props} /></div>
      </div>
      <Link href={newAppointment} className={buttonClass("primary")}>Nueva cita</Link>
    </header>
  );
}

export function DayStrip({ day, today, tz, barberFilter }: CalendarProps) {
  const strip = Array.from({ length: 14 }, (_, i) => addDaysToDay(today, i - 3, tz));
  return (
    <nav aria-label="Días" className="-mx-4 mb-4 overflow-x-auto px-4 scrollbar-none snap-x">
      <ul className="flex w-max gap-2">
        {strip.map(d => {
          const date = inZone(localToUtc(d, 720, tz), tz);
          const selected = d === day;
          return (
            <li key={d} className="snap-start">
              <Link href={agendaHref(d, "dia", barberFilter)} aria-current={selected ? "date" : undefined}
                className={cx("press flex w-12 flex-col items-center rounded-xl border py-2 text-sm", CALENDAR_FOCUS,
                  selected ? "bg-brand text-brand-ink border-brand font-semibold" : "bg-surface border-line hover:border-accent-line",
                  d < today && !selected && "opacity-50")}>
                <span className="text-[12px] capitalize opacity-70">{date.toLocaleDateString("es-CO", { weekday: "short", timeZone: tz }).slice(0, 3)}</span>
                <span className="font-bold tabular-nums">{date.getDate()}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function BarberFilters({ barbers, ...props }: NavigationProps & { barbers: readonly { id: string; name: string }[] }) {
  return (
    <nav aria-label="Filtrar por profesional" className="-mx-4 mb-5 overflow-x-auto px-4 scrollbar-none">
      <div className="flex w-max gap-2">
        {[{ id: null, name: "Todos" }, ...barbers].map(barber => (
          <Link key={barber.id ?? "all"} href={agendaHref(props.day, props.view, barber.id)}
            aria-current={props.barberFilter === barber.id ? "true" : undefined}
            className={cx("press rounded-full border px-3.5 py-1.5 text-sm", CALENDAR_FOCUS,
              props.barberFilter === barber.id ? "bg-brand text-brand-ink border-brand font-semibold" : "bg-surface border-line hover:border-accent-line")}>
            {barber.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function WhatsAppNotice({ names }: { names: readonly string[] }) {
  if (!names.length) return null;
  return (
    <div className="mb-4">
      <Notice>
        {names.length === 1 ? `${names[0]} no tiene` : `${names.join(", ")} no tienen`} WhatsApp y no
        recibirá{names.length === 1 ? "" : "n"} avisos de sus reservas.{" "}
        <Link href="/panel/equipo" className="font-semibold underline underline-offset-4">Añádalo en Equipo</Link>
      </Notice>
    </div>
  );
}
