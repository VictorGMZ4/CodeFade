import { connection } from "next/server";
import { db } from "@/lib/db";
import { adminEmails } from "@/lib/admin";
import { isCronAuthorized } from "@/lib/cron-auth";
import { diagnose, type Diagnosis, type DiagnosisInput } from "@/lib/diagnosis";
import { renderDiagnosisEmail } from "@/lib/diagnosis-email";
import { sendDiagnosisEmail } from "@/lib/notify";
import { siteUrl } from "@/lib/site-url";
import { formatDayLong, formatTime } from "@/lib/time";
import { Prisma } from "@/generated/prisma/client";

// Diagnóstico diario: Vercel Cron lo llama a las 6:00 a. m. de Colombia
// (vercel.json, 11:00 UTC) con Authorization: Bearer <CRON_SECRET>.
// - ?enviar=0 solo devuelve el resultado (para un bot o una prueba), sin correo ni registro.
// - Si ya se envió en las últimas horas no se repite (reintentos de Vercel), salvo con ?forzar=1.
// La respuesta y el correo llevan solo conteos: nunca correos, teléfonos ni IP.

const DAY_MS = 24 * 60 * 60 * 1000;
const RESEND_GAP_MS = 20 * 60 * 60 * 1000;
const DB_TIMEOUT_MS = 5000;
const REPORT_TZ = "America/Bogota";
const JOB = "diagnostico";

async function databaseResponds() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), DB_TIMEOUT_MS); });
  try {
    await Promise.race([db.$queryRaw`SELECT 1`, timeout]);
    return true;
  } catch (error) {
    console.error("[diagnostico] la base de datos no responde", error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Intentos agrupados en la base por tipo (dos primeros segmentos de la clave)
 * y por cuántos intentos tuvo cada clave. Las claves completas llevan correos
 * o IP y nunca salen de la base; el resultado queda en pocas filas aunque haya
 * miles de orígenes distintos.
 */
function attemptGroups(since: Date) {
  return db.$queryRaw<{ type: string; perKey: number; keys: number }[]>(Prisma.sql`
    SELECT type, "perKey", count(*)::int AS keys FROM (
      SELECT split_part(key, ':', 1) || ':' || split_part(key, ':', 2) AS type, count(*)::int AS "perKey"
      FROM "RateLimitHit" WHERE "createdAt" >= ${since} GROUP BY key
    ) per_key GROUP BY type, "perKey"
  `);
}

async function collect(now: Date): Promise<DiagnosisInput> {
  const since = new Date(now.getTime() - DAY_MS);
  const [lastRun, reminderRuns, rateLimitHits, adminCodes] = await Promise.all([
    db.cronRun.findFirst({ where: { job: "reminders" }, orderBy: { startedAt: "desc" }, select: { startedAt: true } }),
    db.cronRun.findMany({ where: { job: "reminders", startedAt: { gte: since } }, select: { ok: true, summary: true } }),
    attemptGroups(since),
    db.adminLoginCode.findMany({ where: { createdAt: { gte: since } }, select: { attempts: true, usedAt: true, expiresAt: true } }),
  ]);
  return { now, databaseOk: true, lastReminderRunAt: lastRun?.startedAt ?? null, reminderRuns, rateLimitHits, adminCodes };
}

/** Diagnóstico cuando no se pudo leer: base caída, o base viva pero la lectura falló. */
function unreadable(now: Date, databaseOk: boolean): Diagnosis {
  const empty = diagnose({ now, databaseOk, lastReminderRunAt: now, reminderRuns: [], rateLimitHits: [], adminCodes: [] });
  if (!databaseOk) return { ...empty, reminders: { ...empty.reminders, minutesSinceLastRun: null } };
  const finding = { level: "urgente" as const, area: "base" as const, message: "La base responde, pero no se pudieron leer los datos del diagnóstico: revise los registros." };
  return { ...empty, status: "urgente", findings: [finding, ...empty.findings], reminders: { ...empty.reminders, minutesSinceLastRun: null } };
}

async function buildDiagnosis(now: Date): Promise<{ diagnosis: Diagnosis; databaseOk: boolean }> {
  if (!(await databaseResponds())) return { diagnosis: unreadable(now, false), databaseOk: false };
  try {
    return { diagnosis: diagnose(await collect(now)), databaseOk: true };
  } catch (error) {
    console.error("[diagnostico] no se pudieron leer los datos", error);
    return { diagnosis: unreadable(now, true), databaseOk: true };
  }
}

async function sentRecently(now: Date) {
  const last = await db.cronRun.findFirst({ where: { job: JOB, startedAt: { gte: new Date(now.getTime() - RESEND_GAP_MS) } }, select: { id: true } });
  return last !== null;
}

async function deliver(diagnosis: Diagnosis, now: Date) {
  const to = adminEmails();
  if (to.length === 0) return "Sin destinatarios: configure ADMIN_EMAILS.";
  const dateLabel = `${formatDayLong(now, REPORT_TZ)}, ${formatTime(now, REPORT_TZ)}`;
  const email = renderDiagnosisEmail(diagnosis, { dateLabel, adminUrl: new URL("/admin", siteUrl()).toString() });
  try {
    await sendDiagnosisEmail({ to, ...email });
    return null;
  } catch (error) {
    console.error("[diagnostico] no se pudo enviar el correo", error);
    return "No se pudo enviar el correo del diagnóstico.";
  }
}

async function record(diagnosis: Diagnosis, startedAt: Date, emailError: string | null) {
  const summary = { status: diagnosis.status, findings: diagnosis.findings.length, emailError };
  try {
    await db.cronRun.create({ data: { job: JOB, startedAt, ok: diagnosis.status === "ok" && !emailError, summary } });
  } catch (error) {
    console.error("[diagnostico] no se pudo guardar la ejecución", error);
  }
}

export async function GET(request: Request) {
  await connection();
  if (!isCronAuthorized(request, process.env.CRON_SECRET)) return new Response("No autorizado", { status: 401 });

  const now = new Date();
  const params = new URL(request.url).searchParams;
  const { diagnosis, databaseOk } = await buildDiagnosis(now);
  const headers = { "Cache-Control": "no-store" };

  if (params.get("enviar") === "0") return Response.json({ ...diagnosis, emailed: false, skipped: null }, { headers });
  // Sin base no se puede saber si ya salió: se envía igual, porque avisar de la caída importa más.
  if (databaseOk && params.get("forzar") !== "1" && (await sentRecently(now).catch(() => false))) {
    return Response.json({ ...diagnosis, emailed: false, skipped: "Ya se envió en las últimas 20 horas (use ?forzar=1)." }, { headers });
  }

  const emailError = await deliver(diagnosis, now);
  if (databaseOk) await record(diagnosis, now, emailError);
  return Response.json({ ...diagnosis, emailed: !emailError, emailError }, { headers });
}
