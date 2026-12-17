import Link from "next/link";
import { Badge, Card, cx } from "@/components/ui";
import { colorFor } from "@/lib/colors";
import { formatPrice } from "@/lib/format";
import { whatsappLink } from "@/lib/notify";
import { formatDayLong, formatTime } from "@/lib/time";
import { AppointmentActions } from "../appointment-actions";
import { CopyLink } from "../copy-link";
import type { DayAppointment } from "./data";
import "./agenda.css";

const STATUS_LABEL = {
  BOOKED: { text: "Reservada", className: "bg-accent-soft text-accent-ink" },
  COMPLETED: { text: "Atendida", className: "bg-ok-soft text-ok" },
  CANCELLED: { text: "Cancelada", className: "bg-raised text-muted" },
  NO_SHOW: { text: "No vino", className: "bg-danger-soft text-danger" },
} as const;
type DayProps = {
  appointments: readonly DayAppointment[];
  shop: { name: string; currency: string; slug: string; timezone: string };
  isOwner: boolean;
  serviceCount: number;
  isToday: boolean;
  /** Orden de los profesionales para repartir los colores automáticos (igual que la línea del tiempo). */
  colorOrder: readonly string[];
};

/**
 * Citas del día en una línea de tiempo: la hora a la izquierda, una tarjeta por
 * cita con el color de su servicio (o de su profesional) y, si es hoy, la línea
 * de la hora actual entre las citas.
 */
export function DayView({ appointments, shop, isOwner, serviceCount, isToday, colorOrder }: DayProps) {
  if (appointments.length === 0) return <EmptyDay isOwner={isOwner} serviceCount={serviceCount} slug={shop.slug} />;
  const now = new Date();
  // La línea de «ahora» va antes de la primera cita que aún no empieza.
  const nowIndex = isToday ? appointments.findIndex(a => a.startsAt > now) : -1;
  const nowAtEnd = isToday && nowIndex === -1;
  return (
    <>
      <h2 className="mb-3 font-display text-xl">Citas del día</h2>
      <ol id="pnl-lista" className="pnl-tl scroll-mt-28">
        {appointments.map((a, index) => (
          <li key={a.id}>
            {index === nowIndex && <NowLine now={now} timezone={shop.timezone} />}
            <div id={`cita-${a.id}`} className="pnl-tl-item scroll-mt-28">
              <p className="pnl-tl-time tabular-nums">{formatTime(a.startsAt, shop.timezone)}</p>
              <AppointmentCard appointment={a} shop={shop} colorOrder={colorOrder} />
            </div>
          </li>
        ))}
        {nowAtEnd && <li><NowLine now={now} timezone={shop.timezone} /></li>}
      </ol>
    </>
  );
}

function NowLine({ now, timezone }: { now: Date; timezone: string }) {
  return (
    <div className="pnl-tl-now" role="separator" aria-label={`Ahora, ${formatTime(now, timezone)}`}>
      <span className="tabular-nums">{formatTime(now, timezone)}</span>
    </div>
  );
}

function EmptyDay({ isOwner, serviceCount, slug }: { isOwner: boolean; serviceCount: number; slug: string }) {
  return (
    <Card className="p-6 text-center">
      <p className="font-medium">No hay citas este día</p>
      {isOwner && serviceCount === 0 ? (
        <p className="mt-1 text-muted">
          Primero <Link href="/panel/servicios" className="font-semibold text-accent-ink underline underline-offset-4">añada sus servicios</Link>{" "}
          para que los clientes puedan reservar.
        </p>
      ) : <>
        <p className="mt-1 mb-4 text-muted">Comparta su enlace para que los clientes reserven solos.</p>
        <CopyLink url={`${process.env.APP_URL ?? ""}/b/${slug}`} />
      </>}
    </Card>
  );
}

/** Nombre en dos líneas: el primero suave y el resto destacado. */
function splitName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? { first, rest: rest.join(" ") } : { first: "", rest: first ?? "" };
}

function AppointmentCard({ appointment: a, shop, colorOrder }: { appointment: DayAppointment; shop: DayProps["shop"]; colorOrder: readonly string[] }) {
  const status = STATUS_LABEL[a.status];
  const barberTone = colorFor(a.barber.color, Math.max(0, colorOrder.indexOf(a.barberId)));
  const name = splitName(a.customer.name);
  return (
    <article className={cx("pnl-tl-card", a.status === "CANCELLED" && "opacity-60")} data-tone={a.service.color ?? barberTone}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="pnl-tl-name">
            {name.first && <span className="pnl-tl-first">{name.first}</span>}
            <span className="pnl-tl-rest">{name.rest}</span>
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className={cx("rounded-full px-2.5 py-0.5 text-xs font-semibold", status.className)}>{status.text}</span>
            {a.source === "MANUAL" && <Badge>Manual</Badge>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {a.customer.phone && (
            <a href={`tel:${a.customer.phone}`} className="pnl-tl-call press" aria-label={`Llamar a ${a.customer.name}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />
              </svg>
            </a>
          )}
          <span className="pnl-tl-avatar" data-tone={barberTone} title={a.barber.name}>
            {a.barber.photoUrl
              // eslint-disable-next-line @next/next/no-img-element -- fotos ya reducidas al subirlas
              ? <img src={a.barber.photoUrl} alt="" width={44} height={44} />
              : <span aria-hidden="true">{a.barber.name.trim()[0]?.toUpperCase() ?? "?"}</span>}
            <span className="sr-only">Con {a.barber.name}</span>
          </span>
        </div>
      </header>
      <p className="pnl-tl-meta">
        {a.service.name} · hasta {formatTime(a.endsAt, shop.timezone)} · {a.barber.name} · <span className="tabular-nums">{formatPrice(a.priceCents, shop.currency)}</span>
      </p>
      {a.notes && <p className="pnl-tl-note">“{a.notes}”</p>}
      <AppointmentLinks appointment={a} shop={shop} />
    </article>
  );
}

function AppointmentLinks({ appointment: a, shop }: { appointment: DayAppointment; shop: DayProps["shop"] }) {
  const time = formatTime(a.startsAt, shop.timezone);
  const message = `Hola ${a.customer.name}, te escribimos de ${shop.name} por tu cita de ${a.service.name} el ${formatDayLong(a.startsAt, shop.timezone)} a las ${time}.`;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      {a.customer.phone && (
        <a href={whatsappLink(a.customer.phone, message)} target="_blank" rel="noopener noreferrer" className="press font-medium text-ok">WhatsApp</a>
      )}
      <AppointmentActions id={a.id} status={a.status} isPast={a.startsAt < new Date()} />
    </div>
  );
}
