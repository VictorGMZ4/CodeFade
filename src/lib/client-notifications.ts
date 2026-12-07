import "server-only";
import { after } from "next/server";
import { db } from "@/lib/db";
import { sendRescheduleNotice } from "@/lib/notify";
import { siteUrl } from "@/lib/site-url";

/**
 * Confirma al cliente el cambio de su cita. `rescheduleCount` es el número de
 * cambios tras este: si al enviar ya hubo otro, este aviso sobra (el siguiente
 * lleva la hora correcta).
 */
export async function notifyClientRescheduled(appointmentId: string, previousStartsAt: Date, rescheduleCount: number): Promise<void> {
  try {
    after(async () => {
      try {
        const appointment = await db.appointment.findUnique({
          where: { id: appointmentId },
          include: { shop: true, customer: true, service: true, barber: true },
        });
        if (!appointment || appointment.shop.isDemo || appointment.status !== "BOOKED"
          || appointment.rescheduleCount !== rescheduleCount) return;
        const { customer, shop, barber, service } = appointment;
        const customerEmail = appointment.contactEmail ?? customer.email;
        if (!customer.phone && !customerEmail) return;

        const results = await sendRescheduleNotice({
          customerName: customer.name,
          customerPhone: customer.phone,
          customerEmail,
          shopName: shop.name,
          shopAddress: shop.address,
          serviceName: service.name,
          barberName: barber.name,
          startsAt: appointment.startsAt,
          previousStartsAt,
          timezone: shop.timezone,
          manageUrl: `${siteUrl().origin}/cita/${appointment.manageToken}`,
        });
        if (!results.some(result => result.ok)) {
          console.error("[cambio] Falló el envío", appointmentId, results.map(result => result.channel).join(", "));
        }
      } catch {
        console.error("[cambio] No se pudo procesar el aviso", appointmentId);
      }
    });
  } catch {
    console.error("[cambio] No se pudo programar el envío", appointmentId);
  }
}
