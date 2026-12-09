import Link from "next/link";
import type { ReactNode } from "react";
import { AnimatedIcon, type AnimatedIconName } from "@/components/animated-icon";
import { formatPrice } from "@/lib/format";
import { formatTime } from "@/lib/time";
import { summarizeDay, weekDelta } from "@/lib/day-summary";
import type { DayAppointment } from "./data";

type Props = {
  appointments: readonly DayAppointment[];
  hours: Parameters<typeof summarizeDay>[1];
  lastWeekCount: number;
  isToday: boolean;
  shop: { currency: string; timezone: string };
};

/**
 * Resumen del día arriba de la agenda: el número grande de citas, un medidor de
 * ocupación y cuatro tarjetas que llevan a su detalle.
 */
export function TodaySummary({ appointments, hours, lastWeekCount, isToday, shop }: Props) {
  const now = new Date();
  const summary = summarizeDay(appointments, hours, now);
  const next = isToday ? appointments.find(a => a.status === "BOOKED" && a.startsAt.getTime() === summary.next?.startsAt.getTime()) : undefined;
  const price = (cents: number) => formatPrice(cents, shop.currency);
  return (
    <section aria-labelledby="pnl-today-title" className="pnl-today">
      <div className="pnl-today-hero">
        <p className="text-[13px] font-medium text-muted">Resumen del día</p>
        <h2 id="pnl-today-title" className="brand-display brand-display-lg mt-1">
          Su día <span className="pnl-soft">{isToday ? "hoy" : "en la agenda"}</span>
        </h2>
        <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <p className="pnl-today-delta">{weekDelta(summary.count, lastWeekCount)}</p>
            <p className="pnl-today-number tabular-nums" aria-label={`${summary.count} ${summary.count === 1 ? "cita" : "citas"}`}>
              {summary.count}<span>{summary.count === 1 ? "cita" : "citas"}</span>
            </p>
          </div>
          <Gauge value={summary.occupancy} />
        </div>
      </div>

      <ul className="pnl-today-tiles">
        <Tile icon="card" label="Ingresos del día" href="/panel/metricas?periodo=hoy" tone="sky"
          value={price(summary.expected)}
          detail={summary.collected > 0 ? `${price(summary.collected)} ya atendidos` : "Previstos con las citas"} />
        <Tile icon="clock" label="Próxima cita" tone="violet" href={next ? `#cita-${next.id}` : "/panel/citas/nueva"}
          value={next ? formatTime(next.startsAt, shop.timezone) : "—"}
          detail={next ? `${next.customer.name} · ${next.service.name}` : isToday ? "No quedan citas por atender" : "Solo se muestra hoy"} />
        <Tile icon="check" label="Atendidas" href="#pnl-lista" value={String(summary.completed)}
          detail={summary.count > 0 ? `de ${summary.count} del día` : "Aún sin citas"} tone="mint" />
        <Tile icon="refresh" label="No vinieron" href="/panel/metricas?periodo=hoy" value={String(summary.noShow)}
          detail={summary.cancelled > 0 ? `${summary.cancelled} cancelada${summary.cancelled === 1 ? "" : "s"}` : "Ninguna cancelada"} tone={summary.noShow > 0 ? "rose" : "amber"} />
      </ul>
    </section>
  );
}

function Tile({ icon, label, value, detail, href, tone }: { icon: AnimatedIconName; label: string; value: ReactNode; detail: string; href: string; tone: "sky" | "violet" | "mint" | "amber" | "rose" }) {
  return (
    <li>
      <Link href={href} data-card="" className="pnl-tile press ai-trigger" data-tone={tone}>
        <span className="pnl-tile-icon"><AnimatedIcon name={icon} size={18} mode="hover" /></span>
        <span className="pnl-tile-arrow" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>
        </span>
        <span className="pnl-tile-label">{label}</span>
        <span className="pnl-tile-value tabular-nums">{value}</span>
        <span className="pnl-tile-detail">{detail}</span>
      </Link>
    </li>
  );
}

/** Medidor en arco, de 0 a 100 %, con la aguja en la ocupación del día. */
function Gauge({ value }: { value: number | null }) {
  const ratio = value === null ? 0 : value / 100;
  const angle = Math.PI * (1 - ratio);
  const cx = 70, cy = 70, r = 54;
  const tip = { x: cx + Math.cos(angle) * (r - 8), y: cy - Math.sin(angle) * (r - 8) };
  const ticks = Array.from({ length: 21 }, (_, i) => {
    const a = Math.PI * (1 - i / 20);
    const inner = i % 5 === 0 ? r - 12 : r - 8;
    return <line key={i} x1={cx + Math.cos(a) * inner} y1={cy - Math.sin(a) * inner} x2={cx + Math.cos(a) * r} y2={cy - Math.sin(a) * r} />;
  });
  return (
    <figure className="pnl-gauge" aria-label={value === null ? "Ocupación sin horario cargado" : `Ocupación del ${value} %`}>
      <svg viewBox="0 0 140 80" aria-hidden="true">
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} className="pnl-gauge-track" />
        {value !== null && value > 0 && <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + Math.cos(angle) * r} ${cy - Math.sin(angle) * r}`} className="pnl-gauge-fill" />}
        <g className="pnl-gauge-ticks">{ticks}</g>
        {value !== null && <>
          <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} className="pnl-gauge-needle" />
          <circle cx={tip.x} cy={tip.y} r="4" className="pnl-gauge-tip" />
        </>}
        <circle cx={cx} cy={cy} r="3.5" className="pnl-gauge-hub" />
      </svg>
      <figcaption><strong className="tabular-nums">{value === null ? "—" : `${value} %`}</strong> ocupación</figcaption>
    </figure>
  );
}
