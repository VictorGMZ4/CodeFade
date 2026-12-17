import Link from "next/link";
import { dayWindow, occupancyPhrase, sunProgress } from "@/lib/day-gauge";
import { minuteOfDay, summarizeDay, weekDelta } from "@/lib/day-summary";
import { formatPrice } from "@/lib/format";
import { formatTime, minutesToHHMM } from "@/lib/time";
import type { DayAppointment } from "./data";
import { DayGauge } from "./day-gauge";
import "./agenda.css";

type Props = {
  appointments: readonly DayAppointment[];
  hours: Parameters<typeof summarizeDay>[1];
  lastWeekCount: number;
  isToday: boolean;
  dayStart: Date;
  shop: { currency: string; timezone: string };
};

/**
 * Resumen del día arriba de la agenda: el número grande de citas con las
 * atendidas y las que no vinieron, y el medidor de ocupación con los ingresos
 * y la próxima cita.
 */
export function TodaySummary({ appointments, hours, lastWeekCount, isToday, dayStart, shop }: Props) {
  const now = new Date();
  const summary = summarizeDay(appointments, hours, now);
  const next = isToday ? appointments.find(a => a.status === "BOOKED" && a.startsAt.getTime() === summary.next?.startsAt.getTime()) : undefined;
  const price = (cents: number) => formatPrice(cents, shop.currency);
  const workday = dayWindow(hours);
  const sun = isToday ? sunProgress(minuteOfDay(now, dayStart), workday) : null;
  const noShowDetail = summary.cancelled > 0 ? `${summary.cancelled} cancelada${summary.cancelled === 1 ? "" : "s"}` : "Ninguna cancelada";

  return (
    <section aria-labelledby="pnl-today-title" className="pnl-today">
      <div className="pnl-today-hero">
        <p className="text-[13px] font-medium text-muted">Resumen del día</p>
        <h2 id="pnl-today-title" className="brand-display brand-display-lg mt-1">
          Su día <span className="pnl-soft">{isToday ? "hoy" : "en la agenda"}</span>
        </h2>
        <p className="pnl-today-delta mt-4">{weekDelta(summary.count, lastWeekCount)}</p>
        <p className="pnl-today-number tabular-nums" aria-label={`${summary.count} ${summary.count === 1 ? "cita" : "citas"}`}>
          {summary.count}<span>{summary.count === 1 ? "cita" : "citas"}</span>
        </p>
        <dl className="pnl-today-stats">
          <HeroStat label="Atendidas" value={summary.completed} detail={summary.count > 0 ? `de ${summary.count} del día` : "Aún sin citas"} href="#pnl-lista" />
          <HeroStat label="No vinieron" value={summary.noShow} detail={noShowDetail} href="/panel/metricas?periodo=hoy" />
        </dl>
      </div>

      <DayGauge
        percent={summary.occupancy}
        sun={sun}
        phrase={occupancyPhrase(summary.occupancy)}
        open={workday ? minutesToHHMM(workday.openMin) : null}
        close={workday ? minutesToHHMM(workday.closeMin) : null}
        left={{
          label: "Ingresos del día", value: price(summary.expected), href: "/panel/metricas?periodo=hoy",
          detail: summary.collected > 0 ? `${price(summary.collected)} ya atendidos` : "Previstos con las citas",
        }}
        right={{
          label: "Próxima cita", value: next ? formatTime(next.startsAt, shop.timezone) : "—",
          href: next ? `#cita-${next.id}` : "/panel/citas/nueva",
          detail: next ? `${next.customer.name} · ${next.service.name}` : isToday ? "No quedan citas por atender" : "Solo se muestra hoy",
        }}
      />
    </section>
  );
}

function HeroStat({ label, value, detail, href }: { label: string; value: number; detail: string; href: string }) {
  return (
    <div>
      <dt className="pnl-arc-label">{label}</dt>
      <dd className="m-0">
        <Link href={href} className="pnl-today-stat press">
          <span className="pnl-arc-value tabular-nums">{value}</span>
          <span className="pnl-arc-detail">{detail}</span>
        </Link>
      </dd>
    </div>
  );
}
