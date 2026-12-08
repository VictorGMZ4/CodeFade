"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { logAdminAction } from "@/lib/admin-audit";
import {
  ADMIN_CODE_MAX_ATTEMPTS, ADMIN_CODE_MINUTES, createAdminSession, deleteAdminSession, hashAdminCode, newAdminCode, sameHash,
} from "@/lib/admin-session";
import { requireAdminIdentity } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendAdminCode } from "@/lib/notify";
import { consume, PANEL_RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";

export type AdminCodeState = { message?: string; sent?: boolean } | undefined;

// Topes por hora: 5 códigos enviados y 5 comprobaciones, además de 5 intentos por código.
const WINDOW_MS = 60 * 60 * 1000;

/** Envía un código nuevo al correo del administrador; al salir el correo anula los anteriores. */
export async function requestAdminCode(_state: AdminCodeState, _formData: FormData): Promise<AdminCodeState> {
  const user = await requireAdminIdentity();
  if ((await consume(`admin-code:send:${user.id}`, 5, WINDOW_MS)).limited) return { message: PANEL_RATE_LIMIT_MESSAGE };

  const code = newAdminCode();
  const now = new Date();
  const created = await db.adminLoginCode.create({
    data: { userId: user.id, codeHash: hashAdminCode(user.id, code), expiresAt: new Date(now.getTime() + ADMIN_CODE_MINUTES * 60 * 1000) },
    select: { id: true },
  });
  try {
    await sendAdminCode({ to: user.email, code });
  } catch (error) {
    console.error("[admin] No se pudo enviar el código.", error);
    // Si el correo no salió, este código no sirve y los anteriores siguen vigentes.
    await db.adminLoginCode.updateMany({ where: { id: created.id }, data: { usedAt: now } });
    return { message: "No se pudo enviar el correo. Inténtelo de nuevo en unos minutos." };
  }
  await db.adminLoginCode.updateMany({ where: { userId: user.id, usedAt: null, id: { not: created.id } }, data: { usedAt: now } });
  return { sent: true };
}

const CodeSchema = z.object({ code: z.string().trim().regex(/^\d{6}$/) });

/** Comprueba el código: 5 intentos por código y 5 por hora. */
export async function verifyAdminCode(_state: AdminCodeState, formData: FormData): Promise<AdminCodeState> {
  const user = await requireAdminIdentity();
  const parsed = CodeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { sent: true, message: "Escriba los 6 dígitos del código." };
  if ((await consume(`admin-code:verify:${user.id}`, 5, WINDOW_MS)).limited) return { sent: true, message: PANEL_RATE_LIMIT_MESSAGE };

  const now = new Date();
  const latest = await db.adminLoginCode.findFirst({
    where: { userId: user.id, usedAt: null, expiresAt: { gt: now } },
    orderBy: { createdAt: "desc" },
  });
  if (!latest) return { message: "El código venció o ya se usó. Pida uno nuevo." };

  // El intento se cuenta antes de comparar: peticiones simultáneas no superan el tope.
  const counted = await db.adminLoginCode.updateMany({
    where: { id: latest.id, usedAt: null, attempts: { lt: ADMIN_CODE_MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });
  if (!counted.count) return { message: "Demasiados intentos con este código. Pida uno nuevo." };
  if (!sameHash(latest.codeHash, hashAdminCode(user.id, parsed.data.code))) return { sent: true, message: "Código incorrecto." };

  // Cada código sirve una sola vez.
  const used = await db.adminLoginCode.updateMany({ where: { id: latest.id, usedAt: null }, data: { usedAt: now } });
  if (!used.count) return { message: "El código ya se usó. Pida uno nuevo." };

  await createAdminSession(user.id, user.sessionVersion);
  await logAdminAction({ adminEmail: user.email, action: "admin.login" });
  redirect("/admin");
}

/** Cierra solo la sesión de administrador; la sesión normal sigue abierta. */
export async function leaveAdmin(): Promise<void> {
  await deleteAdminSession();
  redirect("/panel");
}
