// Sin dependencias de servidor para poder probarla (como admin.ts).
import { timingSafeEqual } from "node:crypto";

/**
 * true si la petición trae la cabecera `Authorization: Bearer <CRON_SECRET>`.
 * Vercel Cron la envía sola cuando CRON_SECRET está definida en el proyecto.
 * La ruta pasa `process.env.CRON_SECRET`. Sin secreto, o con el de ejemplo, ninguna tarea programada se puede llamar.
 */
export function isCronAuthorized(request: Request, secret: string | undefined) {
  const header = request.headers.get("authorization") ?? "";
  if (!secret || secret.length < 16 || secret === "cambia-esto") return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
