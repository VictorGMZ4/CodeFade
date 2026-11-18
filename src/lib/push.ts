import "server-only";
// web-push 4 es un módulo ESM sin exportación por defecto: solo nombres.
import { sendNotification } from "web-push";
import { db } from "@/lib/db";
import { getVapidConfig, type PushPayload } from "@/lib/push-payload";

let loggedDisabled = false;

/** Best effort: ningún fallo de push debe afectar una reserva u otro canal. */
export async function sendPushToUser(userId: string, payload: PushPayload): Promise<void> {
  try {
    const vapidDetails = getVapidConfig(process.env);
    if (!vapidDetails) {
      if (!loggedDisabled) {
        loggedDisabled = true;
        console.info("[push] Desactivado: configuración VAPID incompleta.");
      }
      return;
    }
    const subscriptions = await db.pushSubscription.findMany({ where: { userId } });
    await Promise.all(subscriptions.map(async (subscription) => {
      // Incluye las claves para no borrar/actualizar una suscripción renovada mientras se enviaba.
      const where = { id: subscription.id, userId, p256dh: subscription.p256dh, auth: subscription.auth };
      try {
        await sendNotification({
          endpoint: subscription.endpoint,
          keys: { p256dh: subscription.p256dh, auth: subscription.auth },
        }, JSON.stringify(payload), { vapidDetails, TTL: 86_400, urgency: "high", timeout: 10_000 });
        await db.pushSubscription.updateMany({ where, data: { lastUsedAt: new Date() } });
      } catch (error) {
        const status = typeof error === "object" && error !== null && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : undefined;
        if (status === 404 || status === 410) {
          try {
            await db.pushSubscription.deleteMany({ where });
          } catch {
            console.error("[push] No se pudo eliminar una suscripción vencida.");
          }
        } else {
          // No registrar errores crudos: pueden contener endpoint, claves o payload.
          console.error("[push] Falló el envío o la actualización de la suscripción.", { status: status ?? "interno" });
        }
      }
    }));
  } catch {
    console.error("[push] No se pudieron preparar los envíos.");
  }
}
