"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/db";

export async function setReviewHidden(id: string, hidden: boolean) {
  const { shop } = await requireOwner();
  const input = z.object({ id: z.string().min(1).max(100), hidden: z.boolean() }).safeParse({ id, hidden });
  if (!input.success) return;
  const result = await db.review.updateMany({
    where: { id, shopId: shop.id }, data: { hiddenAt: hidden ? new Date() : null },
  });
  if (result.count) {
    revalidatePath("/panel/resenas");
    revalidatePath(`/b/${shop.slug}`);
  }
}
