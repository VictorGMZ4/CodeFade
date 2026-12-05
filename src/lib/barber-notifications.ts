import "server-only";
import { after } from "next/server";
import { db } from "@/lib/db";
import { sendBarberNotice } from "@/lib/notify";
import { featureShop, hasFeature } from "@/lib/plan-features";
import { sendPushToUser } from "@/lib/push";
import { buildPushPayload } from "@/lib/push-payload";
import type { NotificationType } from "@/generated/prisma/client";

/** Se ejecuta después de confirmar la cita, fuera de su transacción. */
export async function notifyBarber(
  appointment: { id: string; shopId: string; barberId: string; startsAt?: Date }, type: NotificationType,
  options: { barberId?: string; previousStartsAt?: Date } = {},
) {
  const barberId = options.barberId ?? appointment.barberId;
  // La cancelación por cambio de profesional se refiere a la hora anterior.
  const noticeStartsAt = type === "CLIENT_CANCELLED" && options.previousStartsAt ? options.previousStartsAt : appointment.startsAt;
  try {
    await db.notification.create({ data: {
      shopId: appointment.shopId, barberId, appointmentId: appointment.id, type,
      previousStartsAt: options.previousStartsAt, startsAt: noticeStartsAt,
    } });
  } catch (error) {
    console.error("[avisos] No se pudo guardar el aviso", error);
  }

  // El envío es independiente: un fallo al guardar no impide intentar WhatsApp.
  try {
    after(async () => {
      try {
        const data = await db.appointment.findUnique({
          where: { id: appointment.id },
          include: { customer: true, service: true, shop: true },
        });
        if (!data || data.shop.isDemo) return;
        const barber = await db.barber.findUnique({ where: { id: barberId } });
        if (!barber) return;
        const plan = featureShop(data.shop);
        if (barber.userId && !hasFeature(plan, "staffAccess")) {
          const membership = await db.membership.findUnique({
            where: { userId_shopId: { userId: barber.userId, shopId: appointment.shopId } },
            select: { role: true },
          });
          if (membership?.role === "STAFF") return;
        }
        const notice = {
          type, customerName: data.customer.name, serviceName: data.service.name,
          startsAt: noticeStartsAt ?? data.startsAt, previousStartsAt: options.previousStartsAt,
          timezone: data.shop.timezone,
        };
        await Promise.all([
          (async () => {
            // El envío por WhatsApp requiere además que el plan incluya ese canal.
            if (!barber.phone || !hasFeature(plan, "staffWhatsApp")) return;
            try {
              await sendBarberNotice({ ...notice, barberName: barber.name, barberPhone: barber.phone });
            } catch {
              console.error("[avisos] No se pudo enviar WhatsApp.");
            }
          })(),
          (async () => {
            if (!barber.userId) return;
            try {
              await sendPushToUser(barber.userId, buildPushPayload({ ...notice, appointmentId: appointment.id }));
            } catch {
              console.error("[avisos] No se pudo preparar el aviso push.");
            }
          })(),
        ]);
      } catch {
        console.error("[avisos] No se pudieron cargar los datos para enviar avisos.");
      }
    });
  } catch (error) {
    console.error("[avisos] No se pudo programar el envío", error);
  }
}
