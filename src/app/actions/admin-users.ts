"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { isAdminEmail } from "@/lib/admin";
import { logAdminAction } from "@/lib/admin-audit";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { issuePasswordReset } from "@/lib/password-reset";

const UserSchema = z.object({ userId: z.string().min(1).max(64) });

async function targetUser(formData: FormData) {
  const parsed = UserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return null;
  return db.user.findUnique({ where: { id: parsed.data.userId }, select: { id: true, email: true, name: true, blockedAt: true } });
}

/** Envía al usuario un enlace para crear una contraseña nueva (no a cuentas bloqueadas). */
export async function sendUserResetLink(formData: FormData) {
  const admin = await requireAdmin();
  const user = await targetUser(formData);
  if (!user || user.blockedAt) return;
  try {
    await issuePasswordReset(user);
  } catch (error) {
    console.error("[admin] No se pudo enviar el enlace de contraseña.", error);
    return;
  }
  await logAdminAction({ adminEmail: admin.email, action: "user.resetLink", targetEmail: user.email });
  revalidatePath("/admin/usuarios");
}

/** Cierra todas las sesiones abiertas del usuario (debe volver a ingresar). */
export async function logoutUserEverywhere(formData: FormData) {
  const admin = await requireAdmin();
  const user = await targetUser(formData);
  // A sí mismo no: perdería también la sesión de administrador.
  if (!user || user.id === admin.id) return;
  await db.user.update({ where: { id: user.id }, data: { sessionVersion: { increment: 1 } } });
  await logAdminAction({ adminEmail: admin.email, action: "user.logoutAll", targetEmail: user.email });
  revalidatePath("/admin/usuarios");
}

const BlockSchema = z.object({ blocked: z.enum(["true", "false"]) });

/** Bloquea (y cierra sus sesiones) o desbloquea a un usuario. Nunca a uno mismo ni a otro administrador. */
export async function setUserBlocked(formData: FormData) {
  const admin = await requireAdmin();
  const user = await targetUser(formData);
  const parsed = BlockSchema.safeParse(Object.fromEntries(formData));
  if (!user || !parsed.success || user.id === admin.id || isAdminEmail(user.email)) return;
  const blocked = parsed.data.blocked === "true";
  await db.user.update({
    where: { id: user.id },
    data: blocked ? { blockedAt: new Date(), sessionVersion: { increment: 1 } } : { blockedAt: null },
  });
  await logAdminAction({ adminEmail: admin.email, action: blocked ? "user.block" : "user.unblock", targetEmail: user.email });
  revalidatePath("/admin/usuarios");
}
