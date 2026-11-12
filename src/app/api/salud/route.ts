import { connection } from "next/server";
import { db } from "@/lib/db";

const DB_TIMEOUT_MS = 5000;
// El resultado se reutiliza unos segundos: una ráfaga de visitas no carga la base.
const CACHE_MS = 15_000;
let last: { ok: boolean; at: number } | null = null;

async function checkDatabase() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), DB_TIMEOUT_MS); });
  try {
    await Promise.race([db.$queryRaw`SELECT 1`, timeout]);
    return true;
  } catch (error) {
    console.error("[salud] la base de datos no responde", error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Ruta de salud para el monitoreo de caídas (UptimeRobot u otro): responde
 * 200 si la app y la base de datos contestan, y 503 si la base no responde.
 * No devuelve datos del negocio ni detalles del error.
 */
export async function GET() {
  await connection();
  const now = Date.now();
  if (!last || now - last.at > CACHE_MS) last = { ok: await checkDatabase(), at: now };
  return Response.json({ ok: last.ok }, { status: last.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
