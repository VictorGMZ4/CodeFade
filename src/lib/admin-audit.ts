import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

/** Acciones que quedan en el historial del administrador. */
export type AdminAction =
  | "admin.login"
  | "shop.payment" | "shop.extendTrial" | "shop.pause"
  | "shop.exempt" | "shop.unexempt" | "shop.delete"
  | "user.resetLink" | "user.logoutAll" | "user.block" | "user.unblock"
  | "code.create" | "code.toggle";

export const ADMIN_ACTION_LABEL: Record<AdminAction, string> = {
  "admin.login": "Entró al panel",
  "shop.payment": "Registró un pago",
  "shop.extendTrial": "Alargó la prueba",
  "shop.pause": "Pausó el negocio",
  "shop.exempt": "Dio plan cortesía",
  "shop.unexempt": "Quitó el plan cortesía",
  "shop.delete": "Borró el negocio",
  "user.resetLink": "Envió enlace de contraseña",
  "user.logoutAll": "Cerró las sesiones",
  "user.block": "Bloqueó el acceso",
  "user.unblock": "Desbloqueó el acceso",
  "code.create": "Creó un código de descuento",
  "code.toggle": "Activó o desactivó un código",
};

export type AdminAuditEntry = {
  adminEmail: string;
  action: AdminAction;
  shopId?: string | null;
  shopName?: string | null;
  targetEmail?: string | null;
  details?: Prisma.InputJsonValue;
};

/**
 * Anota una acción del administrador. Si el registro falla, la acción ya se
 * hizo: se avisa en el servidor y no se interrumpe al administrador.
 */
export async function logAdminAction(entry: AdminAuditEntry): Promise<void> {
  try {
    await db.adminAuditLog.create({ data: entry });
  } catch (error) {
    console.error("[admin] No se pudo guardar el historial.", entry.action, error);
  }
}
