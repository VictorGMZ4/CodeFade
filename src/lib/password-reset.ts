import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { sendPasswordReset } from "@/lib/notify";

const RESET_MS = 60 * 60 * 1000;

/**
 * Crea un enlace de un solo uso (1 hora) para una contraseña nueva, anula los
 * anteriores y lo envía por correo. Lanza si el correo no se pudo enviar.
 */
export async function issuePasswordReset(user: { id: string; email: string; name: string }): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  await db.$transaction(async (tx) => {
    // Serializa solicitudes simultáneas para invalidar también el enlace recién creado.
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${user.id} FOR UPDATE`;
    const now = new Date();
    await tx.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: now } });
    await tx.passwordResetToken.create({ data: {
      userId: user.id, tokenHash: createHash("sha256").update(token).digest("hex"),
      expiresAt: new Date(now.getTime() + RESET_MS),
    } });
  });
  const appUrl = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  await sendPasswordReset({ to: user.email, name: user.name, url: `${appUrl}/restablecer/${token}` });
}
