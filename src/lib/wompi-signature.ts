// Firmas de Wompi (https://docs.wompi.co): sin dependencias de servidor para
// poder probarlas. Las llaves secretas solo se leen en el servidor.
import { createHash, timingSafeEqual } from "node:crypto";

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

/** Firma de integridad del checkout: SHA256(referencia + monto en centavos + moneda + secreto). */
export function integritySignature(reference: string, amountInCents: number, currency: string, secret: string) {
  return sha256(`${reference}${amountInCents}${currency}${secret}`);
}

type WompiEvent = {
  data?: Record<string, unknown>;
  signature?: { properties?: unknown; checksum?: unknown };
  timestamp?: unknown;
};

/** Valor de una ruta como "transaction.amount_in_cents" dentro de `data`. */
function pick(data: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((value, key) => (value && typeof value === "object" ? (value as Record<string, unknown>)[key] : undefined), data);
}

/**
 * Comprueba que un evento lo envió Wompi: se concatenan los valores de
 * `signature.properties`, el `timestamp` y el secreto de eventos, y el SHA256
 * debe coincidir con el checksum (comparado en tiempo constante).
 */
export function isValidEvent(event: WompiEvent, secret: string, headerChecksum?: string | null) {
  if (!secret || !event.data || !event.signature) return false;
  const { properties, checksum } = event.signature;
  if (!Array.isArray(properties) || typeof checksum !== "string" || event.timestamp === undefined) return false;
  if (headerChecksum && headerChecksum.toLowerCase() !== checksum.toLowerCase()) return false;
  const values = properties.map((path) => (typeof path === "string" ? pick(event.data!, path) : undefined));
  if (values.some((value) => value === undefined || value === null)) return false;
  const expected = Buffer.from(sha256(`${values.join("")}${event.timestamp}${secret}`));
  const received = Buffer.from(checksum.toLowerCase());
  return expected.length === received.length && timingSafeEqual(expected, received);
}
