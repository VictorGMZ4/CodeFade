import Link from "next/link";
import { buttonClass, cx } from "@/components/ui";
import { agendaHref, CALENDAR_FOCUS, moveAnchor, VIEW_LABELS, type CalendarProps, type CalendarView } from "./calendar";

const PERIOD_LABELS = { dia: ["Día anterior", "Día siguiente"], semana: ["Semana anterior", "Semana siguiente"],
  mes: ["Mes anterior", "Mes siguiente"], ano: ["Año anterior", "Año siguiente"] } as const;

export function ViewSwitcher({ day, today, view, tz, barberFilter }: CalendarProps & { view: CalendarView }) {
  return (
    <nav aria-label="Vista y período de la agenda" className="flex flex-wrap items-center gap-2">
      <details key={`${view}-${day}`} className="relative">
        <summary aria-label={`Cambiar vista: ${VIEW_LABELS[view]}`} className={cx(buttonClass("secondary", "px-4!"), "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>
          {VIEW_LABELS[view]} <span aria-hidden="true">⌄</span>
        </summary>
        <ul className="absolute left-0 top-full z-30 mt-2 w-40 rounded-xl border border-line bg-surface p-1 shadow-soft">
          {(Object.keys(VIEW_LABELS) as CalendarView[]).map(option => (
            <li key={option}>
              <Link href={agendaHref(day, option, barberFilter)} aria-current={view === option ? "page" : undefined}
                className={cx("flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-accent-soft", CALENDAR_FOCUS,
                  view === option && "bg-accent-soft font-semibold text-accent-ink")}>
                {VIEW_LABELS[option]}
              </Link>
            </li>
          ))}
        </ul>
      </details>
      {([-1, 1] as const).map((step, index) => (
        <Link key={step} href={agendaHref(moveAnchor(day, view, step, tz), view, barberFilter)}
          aria-label={PERIOD_LABELS[view][index]} className={buttonClass("secondary", "w-11 px-0!")}>
          <span aria-hidden="true">{step === -1 ? "←" : "→"}</span>
        </Link>
      ))}
      <Link href={agendaHref(today, view, barberFilter)} aria-label="Ir a hoy" className={buttonClass("secondary", "px-4!")}>Hoy</Link>
    </nav>
  );
}
