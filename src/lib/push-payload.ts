import type { NotificationType } from "@/generated/prisma/client";
import { formatDayShort, formatTime, localDay } from "@/lib/time";

export type PushPayload = { title: string; body: string; url: string; tag: string };

export function getVapidConfig(env: Readonly<Record<string, string | undefined>>) {
  const publicKey = env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = env.VAPID_PRIVATE_KEY?.trim();
  const subject = env.VAPID_SUBJECT?.trim();
  return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

const titles: Record<NotificationType, string> = {
  NEW_BOOKING: "Reserva nueva",
  MANUAL_BY_OWNER: "Reserva del dueño",
  CLIENT_CANCELLED: "Cancelada",
  CLIENT_RESCHEDULED: "Reserva reprogramada",
};

function shortName(value: string) {
  // También evita exponer teléfonos escritos accidentalmente en un nombre.
  const clean = value.replace(/\+?\d[\d\s().-]{5,}\d/g, "").replace(/\s+/g, " ").trim();
  return clean.length > 40 ? `${clean.slice(0, 39)}…` : clean;
}

export function buildPushPayload(notice: {
  type: NotificationType;
  appointmentId: string;
  customerName: string;
  serviceName: string;
  startsAt: Date;
  previousStartsAt?: Date;
  timezone: string;
}): PushPayload {
  const when = (date: Date) => `${formatDayShort(date, notice.timezone)}, ${formatTime(date, notice.timezone)}`;
  let body = `${shortName(notice.customerName)} · ${shortName(notice.serviceName)} · ${when(notice.startsAt)}`;
  if (notice.type === "CLIENT_RESCHEDULED" && notice.previousStartsAt) body += ` · Antes: ${when(notice.previousStartsAt)}`;
  return { title: titles[notice.type], body, url: `/panel?dia=${localDay(notice.startsAt, notice.timezone)}`, tag: notice.appointmentId };
}
