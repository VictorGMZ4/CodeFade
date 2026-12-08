import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// Segundo paso del administrador: además de su sesión normal, un código de 6
// dígitos enviado a su correo abre una sesión de administrador de 12 horas.
const COOKIE = "admin_session";
const AUDIENCE = "admin";
export const ADMIN_SESSION_HOURS = 12;
export const ADMIN_CODE_MINUTES = 10;
export const ADMIN_CODE_MAX_ATTEMPTS = 5;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET debe tener al menos 32 caracteres");
  return value;
}

/** Código aleatorio de 6 dígitos (con ceros a la izquierda). */
export function newAdminCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/** Hash del código ligado al usuario: el mismo código no sirve para otra cuenta. */
export function hashAdminCode(userId: string, code: string): string {
  return createHmac("sha256", secret()).update(`admin-code:${userId}:${code}`).digest("hex");
}

export function sameHash(a: string, b: string): boolean {
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function createAdminSession(userId: string, version: number): Promise<void> {
  const expires = new Date(Date.now() + ADMIN_SESSION_HOURS * 60 * 60 * 1000);
  const token = await new SignJWT({ userId, version })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(expires)
    .sign(new TextEncoder().encode(secret()));
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    // strict: el panel de administración nunca se abre desde un enlace de otro sitio.
    sameSite: "strict",
    path: "/admin",
    expires,
  });
}

/** Sesión de administrador vigente para este usuario y versión de sesión. */
export async function hasAdminSession(userId: string, version: number): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret()), { algorithms: ["HS256"], audience: AUDIENCE });
    return payload.userId === userId && payload.version === version;
  } catch {
    return false;
  }
}

export async function deleteAdminSession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
