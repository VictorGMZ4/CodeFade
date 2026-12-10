import { colorFor } from "@/lib/colors";
import { minuteOfDay, timelineRange, timelineSpan, type DayHours } from "@/lib/day-summary";
import { formatTime, minutesToHHMM } from "@/lib/time";
import type { DayAppointment } from "./data";

type Barber = { id: string; name: string; photoUrl: string | null; color: string | null };
type Props = {
  barbers: readonly Barber[];
  /** Orden de todos los profesionales activos, para que cada uno conserve su color al filtrar. */
  colorOrder: readonly string[];
  appointments: readonly DayAppointment[];
  hours: readonly DayHours[];
  dayStart: Date;
  isToday: boolean;
  timezone: string;
};

const STATUS_TEXT = { BOOKED: "Reservada", COMPLETED: "Atendida", NO_SHOW: "No vino", CANCELLED: "Cancelada" } as const;

/**
 * Agenda del día por profesional: una fila por persona, sus citas como bloques
 * de color sobre la línea de horas, las horas fuera de su horario rayadas y una
 * línea en la hora actual. Cada bloque lleva a la tarjeta de la cita.
 */
export function Timeline({ barbers, colorOrder, appointments, hours, dayStart, isToday, timezone }: Props) {
  const visible = appointments.filter(a => a.status !== "CANCELLED");
  const minutes = visible.map(a => ({ start: minuteOfDay(a.startsAt, dayStart), end: minuteOfDay(a.endsAt, dayStart) }));
  const range = timelineRange(minutes, hours);
  const marks = Array.from({ length: (range.endMin - range.startMin) / 60 + 1 }, (_, i) => range.startMin + i * 60);
  const nowMin = isToday ? minuteOfDay(new Date(), dayStart) : null;
  const showNow = nowMin !== null && nowMin >= range.startMin && nowMin <= range.endMin;
  return (
    <section data-card="" className="pnl-timeline" aria-labelledby="pnl-timeline-title">
      <div className="pnl-timeline-head">
        <h2 id="pnl-timeline-title" className="font-display text-xl">Por profesional</h2>
        <p className="text-sm text-muted">{minutesToHHMM(range.startMin)} – {minutesToHHMM(range.endMin)}</p>
      </div>
      <div className="pnl-timeline-scroll">
        <div className="pnl-timeline-grid" style={{ ["--pnl-cols" as string]: marks.length - 1 }}>
          <div className="pnl-timeline-hours" aria-hidden="true">
            <span />
            <div className="pnl-timeline-track">
              {marks.map(m => <span key={m} style={{ left: `${timelineSpan(m, m, range).left}%` }}>{minutesToHHMM(m)}</span>)}
            </div>
          </div>
          {barbers.map(barber => {
            const tone = colorFor(barber.color, Math.max(0, colorOrder.indexOf(barber.id)));
            const own = visible.filter(a => a.barberId === barber.id);
            const shifts = hours.filter(h => h.barberId === barber.id);
            return (
              <div key={barber.id} className="pnl-timeline-row" data-tone={tone}>
                <div className="pnl-timeline-who">
                  {barber.photoUrl
                    // eslint-disable-next-line @next/next/no-img-element -- fotos ya reducidas al subirlas
                    ? <img src={barber.photoUrl} alt="" width={36} height={36} />
                    : <span aria-hidden="true">{barber.name.trim()[0]?.toUpperCase() ?? "?"}</span>}
                  <p>
                    <strong>{barber.name}</strong>
                    <small>{own.length === 0 ? "Sin citas" : `${own.length} ${own.length === 1 ? "cita" : "citas"}`}</small>
                  </p>
                </div>
                <div className="pnl-timeline-track">
                  <Gaps shifts={shifts} range={range} />
                  {own.length === 0 && shifts.length === 0 && <span className="pnl-timeline-off-label">No trabaja este día</span>}
                  {own.map(a => {
                    const span = timelineSpan(minuteOfDay(a.startsAt, dayStart), minuteOfDay(a.endsAt, dayStart), range);
                    return (
                      <a key={a.id} href={`#cita-${a.id}`} className="pnl-block press" data-status={a.status} data-tone={a.service.color ?? tone}
                        style={{ left: `${span.left}%`, width: `${span.width}%` }}
                        title={`${formatTime(a.startsAt, timezone)} · ${a.customer.name} · ${a.service.name}`}>
                        <strong>{a.customer.name}</strong>
                        <span>{formatTime(a.startsAt, timezone)} · {a.service.name}</span>
                        <span className="sr-only">, {STATUS_TEXT[a.status]}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {showNow && (
            <div className="pnl-timeline-now" aria-hidden="true">
              <span />
              <div className="pnl-timeline-track"><i style={{ left: `${timelineSpan(nowMin, nowMin, range).left}%` }} /></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Tramos fuera del horario del profesional, rayados. */
function Gaps({ shifts, range }: { shifts: readonly DayHours[]; range: { startMin: number; endMin: number } }) {
  const sorted = [...shifts].sort((a, b) => a.startMin - b.startMin);
  const gaps: { start: number; end: number }[] = [];
  let cursor = range.startMin;
  for (const s of sorted) {
    if (s.startMin > cursor) gaps.push({ start: cursor, end: s.startMin });
    cursor = Math.max(cursor, s.endMin);
  }
  if (cursor < range.endMin) gaps.push({ start: cursor, end: range.endMin });
  return <>{gaps.map(g => {
    const span = timelineSpan(g.start, g.end, range);
    return <span key={g.start} className="pnl-timeline-gap" style={{ left: `${span.left}%`, width: `${span.width}%` }} />;
  })}</>;
}
