import Link from "next/link";
import { Notice, buttonClass, cx } from "@/components/ui";
import { addDaysToDay, inZone, localToUtc } from "@/lib/time";
import { agendaHref, calendarTitle, CALENDAR_FOCUS, type CalendarProps, type CalendarView, type DayCounts } from "./calendar";
import { ViewSwitcher } from "./view-switcher";
import "./agenda.css";

type NavigationProps = CalendarProps & { view: CalendarView };

export function AgendaHeader(props: NavigationProps) {
  const { day, view, tz, barberFilter } = props;
  const newAppointment = `/panel/citas/nueva?${new URLSearchParams({ dia: day, ...(barberFilter ? { barbero: barberFilter } : {}) })}`;
  if (view === "dia") return <DayHeader {...props} newAppointment={newAppointment} />;
  return (
    <header className="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-muted">Agenda</p>
        <h1 className="brand-display brand-display-lg break-words">{calendarTitle(day, view, tz)}</h1>
        <div className="mt-3"><ViewSwitcher {...props} /></div>
      </div>
      <Link href={newAppointment} className={buttonClass("primary")}>Nueva cita</Link>
    </header>
  );
}

/**
 * Encabezado de la vista diaria: el día de la semana en grande con un punto de
 * color y el número del día a la derecha, como una agenda de bolsillo.
 */
function DayHeader({ day, today, tz, newAppointment, ...props }: NavigationProps & { newAppointment: string }) {
  const date = inZone(localToUtc(day, 720, tz), tz);
  const weekday = date.toLocaleDateString("es-CO", { weekday: "short", timeZone: tz }).replace(".", "").slice(0, 3);
  const monthText = date.toLocaleDateString("es-CO", { month: "long", year: "numeric", timeZone: tz });
  const month = monthText.charAt(0).toUpperCase() + monthText.slice(1);
  const when = day === today ? "Hoy" : day === addDaysToDay(today, 1, tz) ? "Mañana" : null;
  return (
    <header className="pnl-dayhead">
      <p className="pnl-dayhead-kicker">{when ? `${when} · ` : ""}{month}</p>
      <h1 className="pnl-dayhead-title">
        <span className="sr-only">{calendarTitle(day, "dia", tz)}</span>
        <span aria-hidden="true" className="pnl-dayhead-weekday">{weekday}<span className="pnl-dayhead-dot">.</span></span>
        <span aria-hidden="true" className="pnl-dayhead-number tabular-nums">{date.getDate()}</span>
      </h1>
      <div className="pnl-dayhead-actions">
        <ViewSwitcher {...props} day={day} today={today} tz={tz} />
        <Link href={newAppointment} className={buttonClass("primary")}>Nueva cita</Link>
      </div>
    </header>
  );
}

export function DayStrip({ day, today, tz, barberFilter, counts = {} }: CalendarProps & { counts?: DayCounts }) {
  const strip = Array.from({ length: 14 }, (_, i) => addDaysToDay(today, i - 3, tz));
  return (
    <nav aria-label="Días" className="pnl-strip -mx-4 mb-4 overflow-x-auto px-4 scrollbar-none snap-x">
      <ul className="flex w-max gap-1">
        {strip.map(d => {
          const date = inZone(localToUtc(d, 720, tz), tz);
          const selected = d === day;
          const count = counts[d] ?? 0;
          const weekday = date.toLocaleDateString("es-CO", { weekday: "short", timeZone: tz }).replace(".", "").slice(0, 3);
          return (
            <li key={d} className="snap-start">
              <Link href={agendaHref(d, "dia", barberFilter)} aria-current={selected ? "date" : undefined}
                aria-label={`${calendarTitle(d, "dia", tz)}${count ? `: ${count} ${count === 1 ? "cita" : "citas"}` : ""}`}
                className={cx("pnl-strip-day press", CALENDAR_FOCUS, d < today && !selected && "opacity-50")}>
                <span className="pnl-strip-num tabular-nums">{date.getDate()}</span>
                <span className="pnl-strip-wd">{weekday}</span>
                <span className="pnl-strip-dot" data-on={count > 0 ? "" : undefined} aria-hidden="true" />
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
