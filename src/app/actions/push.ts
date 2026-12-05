"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { consume, PANEL_RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { getVapidConfig } from "@/lib/push-payload";

export type PushResult = { ok: true } | { ok: false; error: string };

const Endpoint = z.string().min(1).max(2048).pipe(z.url({ protocol: /^https$/ })).refine((value) => {
  const url = new URL(value);
  return !url.username && !url.password && !url.hash;
});
const Key = z.string().min(16).max(256).regex(/^[A-Za-z0-9_-]+$/);
const Subscription = z.object({ endpoint: Endpoint, keys: z.object({ p256dh: Key, auth: Key }) });

export async function subscribePush(subscriptionJson: unknown): Promise<PushResult> {
  try {
    const user = await getUser();
    if (!user) return { ok: false, error: "Inicie sesión para activar los avisos." };
    if (user.mustChangePassword) return { ok: false, error: "Cambie su contraseña antes de activar los avisos." };
    if ((await consume(`push:subscribe:user:${user.id}`, 20, 15 * 60 * 1000)).limited) return { ok: false, error: PANEL_RATE_LIMIT_MESSAGE };
    const parsed = Subscription.safeParse(subscriptionJson);
    if (!parsed.success) return { ok: false, error: "La suscripción de avisos no es válida." };
    if (!getVapidConfig(process.env)) return { ok: false, error: "Los avisos en este celular no están disponibles por ahora." };
    const { endpoint, keys } = parsed.data;
    const userAgent = (await headers()).get("user-agent")?.slice(0, 512) ?? null;
    const data = { userId: user.id, ...keys, userAgent, lastUsedAt: null };
    await db.pushSubscription.upsert({ where: { endpoint }, create: { endpoint, ...data }, update: data });
    return { ok: true };
  } catch {
    console.error("[push:subscribe] No se pudo guardar la suscripción.");
    return { ok: false, error: "No se pudieron activar los avisos. Inténtelo de nuevo." };
  }
}

export async function unsubscribePush(endpoint: unknown): Promise<PushResult> {
  try {
    const user = await getUser();
    if (!user) return { ok: false, error: "Inicie sesión para desactivar los avisos." };
    if ((await consume(`push:unsubscribe:user:${user.id}`, 20, 15 * 60 * 1000)).limited) return { ok: false, error: PANEL_RATE_LIMIT_MESSAGE };
    const parsed = Endpoint.safeParse(endpoint);
    if (!parsed.success) return { ok: false, error: "La suscripción de avisos no es válida." };
    await db.pushSubscription.deleteMany({ where: { endpoint: parsed.data, userId: user.id } });
    return { ok: true };
  } catch {
    console.error("[push:unsubscribe] No se pudo eliminar la suscripción.");
    return { ok: false, error: "No se pudieron desactivar los avisos. Inténtelo de nuevo." };
  }
}
