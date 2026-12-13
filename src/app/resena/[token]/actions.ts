"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { MANAGE_TOKEN } from "@/lib/manage-token";
import { reviewVisit, reviewEligibility } from "@/lib/reviews";
import { clientIp, consume, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";

export type ReviewState = { error?: string; message?: string };
const fields = z.object({
  rating: z.enum(["1", "2", "3", "4", "5"]).transform(Number),
  comment: z.string().max(500).transform(value => value.trim() || null),
});
const expired = "Este enlace ya no está disponible.";
const duplicate = "Ya calificaste esta visita, gracias";

export async function submitReview(token: string, _previous: ReviewState, form: FormData): Promise<ReviewState> {
  const windowMs = 15 * 60_000;
  if ((await consume(`review:ip:${await clientIp()}`, 30, windowMs)).limited) return { error: RATE_LIMIT_MESSAGE };
  if (!z.string().regex(MANAGE_TOKEN).safeParse(token).success) return { error: expired };
  if ((await consume(`review:token:${token}`, 8, windowMs)).limited) return { error: RATE_LIMIT_MESSAGE };
  const parsed = fields.safeParse({ rating: form.get("rating"), comment: form.get("comment") ?? "" });
  if (!parsed.success) return { error: "Elige de 1 a 5 estrellas y escribe hasta 500 caracteres." };
  const visit = await reviewVisit(token);
  if (!visit) return { error: expired };
  if (visit.review) return { message: duplicate };
  const [first, surname] = visit.customer.name.trim().split(/\s+/u);
  const customerName = surname ? `${first} ${Array.from(surname)[0].toLocaleUpperCase("es")}.` : first;
  try {
    await db.appointment.update({
      where: { id: visit.id, ...reviewEligibility(token), review: null },
      data: { review: { create: { ...parsed.data, shopId: visit.shopId, customerName } } },
      select: { id: true },
    });
  } catch (error) {
    if (typeof error !== "object" || error === null || !("code" in error) ||
      (error.code !== "P2002" && error.code !== "P2025")) throw error;
    return (await reviewVisit(token))?.review ? { message: duplicate } : { error: expired };
  }
  revalidatePath(`/b/${visit.shop.slug}`);
  revalidatePath("/panel/resenas");
  return { message: "Gracias por calificar tu visita." };
}
