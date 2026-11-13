import Link from "next/link";
import { Badge, Card, cx } from "@/components/ui";
import { formatPrice } from "@/lib/format";
import { whatsappLink } from "@/lib/notify";
import { formatDayLong, formatTime } from "@/lib/time";
import { AppointmentActions } from "../appointment-actions";
import { CopyLink } from "../copy-link";
import type { DayAppointment } from "./data";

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
};

export function DayView({ appointments, shop, isOwner, serviceCount }: DayProps) {
  const active = appointments.filter(a => a.status !== "CANCELLED");
  const expected = active.reduce((sum, a) => sum + a.priceCents, 0);
  return (
    <>
      {active.length > 0 && <p className="mb-3 text-sm text-muted">
        {active.length} {active.length === 1 ? "cita" : "citas"} · {formatPrice(expected, shop.currency)} previstos
      </p>}
      {appointments.length === 0 ? <EmptyDay isOwner={isOwner} serviceCount={serviceCount} slug={shop.slug} /> : (
        <ol className="grid gap-2">
          {appointments.map(a => <li key={a.id}><AppointmentCard appointment={a} shop={shop} /></li>)}
        </ol>
      )}
    </>
  );
}

function EmptyDay({ isOwner, serviceCount, slug }: { isOwner: boolean; serviceCount: number; slug: string }) {
  return (
    <Card className="p-6 text-center">
      <p className="font-medium">No hay citas este día</p>
      {isOwner && serviceCount === 0 ? (
        <p className="mt-1 text-muted">
          Primero <Link href="/panel/servicios" className="font-semibold text-accent-ink underline underline-offset-4">añade tus servicios</Link>{" "}
          para que los clientes puedan reservar.
        </p>
      ) : <>
        <p className="mt-1 mb-4 text-muted">Comparte tu enlace para que los clientes reserven solos.</p>
        <CopyLink url={`${process.env.APP_URL ?? ""}/b/${slug}`} />
      </>}
    </Card>
  );
}

function AppointmentCard({ appointment: a, shop }: { appointment: DayAppointment; shop: DayProps["shop"] }) {
  const status = STATUS_LABEL[a.status];
  return (
    <Card className={cx("flex gap-4 p-4", a.status === "CANCELLED" && "opacity-60")}>
      <div className="w-14 shrink-0">
        <p className="font-bold tabular-nums">{formatTime(a.startsAt, shop.timezone)}</p>
        <p className="text-sm text-muted tabular-nums">{formatTime(a.endsAt, shop.timezone)}</p>
      </div>
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p className="truncate font-semibold">{a.customer.name}</p>
            {a.source === "MANUAL" && <Badge>Manual</Badge>}
          </div>
          <span className={cx("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold", status.className)}>{status.text}</span>
        </div>
        <p className="truncate text-sm text-muted">{a.service.name} · {a.barber.name} · {formatPrice(a.priceCents, shop.currency)}</p>
        {a.notes && <p className="rounded-lg bg-paper px-2.5 py-1.5 text-sm">“{a.notes}”</p>}
        <AppointmentLinks appointment={a} shop={shop} />
      </div>
    </Card>
  );
}

function AppointmentLinks({ appointment: a, shop }: { appointment: DayAppointment; shop: DayProps["shop"] }) {
  const time = formatTime(a.startsAt, shop.timezone);
  const message = `Hola ${a.customer.name}, te escribimos de ${shop.name} por tu cita de ${a.service.name} el ${formatDayLong(a.startsAt, shop.timezone)} a las ${time}.`;
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      {a.customer.phone && <>
        <a href={whatsappLink(a.customer.phone, message)} target="_blank" rel="noopener noreferrer" className="press font-medium text-ok">WhatsApp</a>
        <a href={`tel:${a.customer.phone}`} className="press text-muted">{a.customer.phone}</a>
      </>}
      <AppointmentActions id={a.id} status={a.status} isPast={a.startsAt < new Date()} />
    </div>
  );
}
