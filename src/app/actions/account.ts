"use server";

import { compare } from "bcryptjs";
import { redirect } from "next/navigation";
import { deleteAccount, OtherShopsError } from "@/lib/account-deletion";
import { requireShop } from "@/lib/auth";
import { db } from "@/lib/db";
import { consume, PANEL_RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { deleteSession } from "@/lib/session";
import type { AuthState } from "./auth";

export async function deleteMyAccount(_state: AuthState, formData: FormData): Promise<AuthState> {
  const { user, shop, isOwner } = await requireShop();
  const { limited } = await consume(`delete-account:user:${user.id}`, 5, 15 * 60 * 1000);
  if (limited) return { message: PANEL_RATE_LIMIT_MESSAGE };
  if (shop.isDemo) return { message: "El negocio de demostración no se puede borrar." };

  const password = formData.get("password");
  const account = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!account || typeof password !== "string" || !await compare(password, account.passwordHash)) {
    return { errors: { password: ["La contraseña no es correcta."] } };
  }
  const name = formData.get("confirmation");
  if (isOwner && (typeof name !== "string" || name.trim().localeCompare(shop.name.trim(), "es", { sensitivity: "accent" }) !== 0)) {
    return { errors: { confirmation: ["Escriba el nombre del negocio tal como aparece."] } };
  }
  try {
    await deleteAccount(user.id, isOwner ? shop.id : null);
  } catch (error) {
    if (error instanceof OtherShopsError) {
      return { message: "Usted es dueño de otro negocio. Escríbanos por WhatsApp desde «Ayuda» para borrarlo con seguridad." };
    }
    console.error("No se pudo borrar la cuenta.", error);
    return { message: "No se pudo borrar su cuenta. Vuelva a intentarlo." };
  }
  await deleteSession();
  redirect("/?cuenta=borrada");
}
