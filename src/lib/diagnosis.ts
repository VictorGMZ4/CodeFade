import { summarizeCronRun } from "@/lib/cron-summary";

export type DiagnosisInput = {
  now: Date;
  databaseOk: boolean;
  /** Última ejecución conocida, aunque sea anterior a las últimas 24 horas. */
  lastReminderRunAt: Date | null;
  /** Ejecuciones de recordatorios en las últimas 24 horas. */
  reminderRuns: { ok: boolean; summary: unknown }[];
  /**
   * Intentos de las últimas 24 horas ya agrupados en la base, sin la clave
   * completa (que lleva correos o IP): `keys` claves del tipo `type`
   * (dos primeros segmentos) tuvieron `perKey` intentos cada una.
   */
  rateLimitHits: { type: string; perKey: number; keys: number }[];
  /** Códigos de administrador creados en las últimas 24 horas. */
  adminCodes: { attempts: number; usedAt: Date | null; expiresAt: Date }[];
};

export type Level = "urgente" | "revisar";
export type Finding = {
  level: Level;
  area: "base" | "recordatorios" | "ataques" | "administrador";
  message: string;
};
export type AttackRow = {
  type: string;
  label: string;
  attempts: number;
  sources: number;
  maxFromOne: number;
  limit: number | null;
  overLimitSources: number;
  sensitive: boolean;
};
export type Diagnosis = {
  status: "ok" | Level;
  findings: Finding[];
  reminders: {
    runs: number; failedRuns: number; sent: number; returnSent: number;
    failures: number; minutesSinceLastRun: number | null;
  };
  attacks: AttackRow[];
  totalAttempts: number;
  admin: { codesRequested: number; wrongAttempts: number; exhaustedCodes: number };
};

const REMINDER_STALE_MINUTES = 60;
const MANY_ATTACK_SOURCES = 3;
const ATTEMPT_SPIKE = 2000;
const ADMIN_CODE_MAX_ATTEMPTS = 5;

const ATTEMPT_TYPES = new Map<string, [label: string, limit: number, sensitive: boolean]>([
  ["login:email-ip", ["Ingreso (correo + IP)", 5, true]],
  ["login:email", ["Ingreso (por correo)", 30, true]],
  ["login:ip", ["Ingreso (por IP)", 20, true]],
  ["signup:ip", ["Registros", 5, true]],
  ["reset:email", ["Recuperar contraseña (por correo)", 3, true]],
  ["reset:ip", ["Recuperar contraseña (por IP)", 10, true]],
  ["reset-password:ip", ["Cambio de contraseña con enlace", 10, true]],
  ["password:user", ["Cambio de contraseña", 5, true]],
  ["admin-code:send", ["Envío de código de administrador", 5, true]],
  ["admin-code:verify", ["Verificación de código de administrador", 5, true]],
  ["delete-account:user", ["Borrar cuenta", 5, false]],
  ["book:ip", ["Reservas", 10, false]],
  ["availability:ip", ["Consulta de horarios", 120, false]],
  ["reschedule:ip", ["Cambios de cita (por IP)", 30, false]],
  ["reschedule:token", ["Cambios de cita (por cita)", 10, false]],
  ["baja:ip", ["Bajas de recordatorios", 30, false]],
  ["checkout:shop", ["Pagos", 20, false]],
  ["photos:shop", ["Fotos", 30, false]],
  ["push:subscribe", ["Activar avisos", 20, false]],
  ["push:unsubscribe", ["Desactivar avisos", 20, false]],
  ["export:shop", ["Exportar datos", 5, false]],
]);

function summarizeReminders({ now, lastReminderRunAt, reminderRuns }: DiagnosisInput): Diagnosis["reminders"] {
  const minutesSinceLastRun = lastReminderRunAt
    ? Math.max(0, Math.floor((now.getTime() - lastReminderRunAt.getTime()) / 60_000))
    : null;
  const totals = { runs: reminderRuns.length, failedRuns: 0, sent: 0, returnSent: 0, failures: 0, minutesSinceLastRun };
  for (const run of reminderRuns) {
    const summary = summarizeCronRun(run.summary);
    if (!run.ok) totals.failedRuns++;
    totals.sent += summary.sent;
    totals.returnSent += summary.returnSent;
    totals.failures += summary.failures.length;
  }
  return totals;
}

function reminderFindings({ minutesSinceLastRun, failedRuns, failures }: Diagnosis["reminders"]): Finding[] {
  const findings: Finding[] = [];
  const area = "recordatorios";
  if (minutesSinceLastRun === null) {
    findings.push({ level: "urgente", area, message: "Los recordatorios nunca se han ejecutado: revise que el cron esté programado." });
  } else if (minutesSinceLastRun > REMINDER_STALE_MINUTES) {
    const duration = minutesSinceLastRun < 120 ? `${minutesSinceLastRun} minutos` : `${Math.round(minutesSinceLastRun / 60)} horas`;
    findings.push({ level: "urgente", area, message: `Los recordatorios no se ejecutan desde hace ${duration}.` });
  }
  if (failedRuns > 0) {
    const runs = failedRuns === 1 ? "1 ejecución de recordatorios tuvo" : `${failedRuns} ejecuciones de recordatorios tuvieron`;
    const sends = failures === 1 ? "1 envío fallido" : `${failures} envíos fallidos`;
    findings.push({ level: "revisar", area, message: `${runs} fallos (${sends}).` });
  }
  return findings;
}

/**
 * Tipo que se muestra. Uno desconocido se reduce a su primer segmento, por si
 * una clave nueva llevara un dato personal en el segundo.
 */
function attackType(rawType: string): [type: string, label: string, limit: number | null, sensitive: boolean] {
  const known = ATTEMPT_TYPES.get(rawType);
  if (known) return [rawType, ...known];
  const first = rawType.split(":", 1)[0] || "desconocido";
  return [first, `Otro (${first})`, null, false];
}

function summarizeAttacks(hits: DiagnosisInput["rateLimitHits"]): AttackRow[] {
  const byType = new Map<string, AttackRow>();
  for (const { type: rawType, perKey, keys } of hits) {
    if (perKey <= 0 || keys <= 0) continue;
    const [type, label, limit, sensitive] = attackType(rawType);
    const prev = byType.get(type) ?? { type, label, limit, sensitive, attempts: 0, sources: 0, maxFromOne: 0, overLimitSources: 0 };
    byType.set(type, {
      ...prev,
      attempts: prev.attempts + perKey * keys,
      sources: prev.sources + keys,
      maxFromOne: Math.max(prev.maxFromOne, perKey),
      overLimitSources: prev.overLimitSources + (limit !== null && perKey > limit ? keys : 0),
    });
  }
  return [...byType.values()].filter((row) => row.attempts > 0).sort((a, b) => b.attempts - a.attempts);
}

function attackFindings(rows: AttackRow[], totalAttempts: number): Finding[] {
  const findings: Finding[] = [];
  for (const { label, sensitive, overLimitSources, maxFromOne } of rows) {
    if (!overLimitSources) continue;
    const sources = overLimitSources === 1 ? "1 origen superó" : `${overLimitSources} orígenes superaron`;
    findings.push({
      level: sensitive && overLimitSources >= MANY_ATTACK_SOURCES ? "urgente" : "revisar",
      area: "ataques",
      message: `${label}: ${sources} el límite (máximo ${maxFromOne} intentos de uno solo).`,
    });
  }
  if (totalAttempts > ATTEMPT_SPIKE) {
    findings.push({ level: "revisar", area: "ataques", message: `Pico de actividad: ${totalAttempts} intentos registrados en 24 h.` });
  }
  return findings;
}

function summarizeAdmin(codes: DiagnosisInput["adminCodes"]): Diagnosis["admin"] {
  let wrongAttempts = 0;
  let exhaustedCodes = 0;
  for (const { attempts, usedAt } of codes) {
    wrongAttempts += Math.max(attempts - (usedAt ? 1 : 0), 0);
    if (usedAt === null && attempts >= ADMIN_CODE_MAX_ATTEMPTS) exhaustedCodes++;
  }
  return { codesRequested: codes.length, wrongAttempts, exhaustedCodes };
}

function adminFindings({ exhaustedCodes, wrongAttempts }: Diagnosis["admin"]): Finding[] {
  if (exhaustedCodes > 0) {
    const codes = exhaustedCodes === 1 ? "1 código" : `${exhaustedCodes} códigos`;
    return [{ level: "urgente", area: "administrador", message: `Alguien agotó los intentos de ${codes} de administrador.` }];
  }
  if (wrongAttempts > 0) {
    const attempts = wrongAttempts === 1 ? "1 intento fallido" : `${wrongAttempts} intentos fallidos`;
    return [{ level: "revisar", area: "administrador", message: `Hubo ${attempts} con el código de administrador.` }];
  }
  return [];
}

export function diagnose(input: DiagnosisInput): Diagnosis {
  const reminders = summarizeReminders(input);
  const attacks = summarizeAttacks(input.rateLimitHits);
  const totalAttempts = attacks.reduce((sum, row) => sum + row.attempts, 0);
  const admin = summarizeAdmin(input.adminCodes);
  const findings: Finding[] = [];
  if (!input.databaseOk) findings.push({ level: "urgente", area: "base", message: "La base de datos no responde." });
  findings.push(...reminderFindings(reminders), ...attackFindings(attacks, totalAttempts), ...adminFindings(admin));
  findings.sort((a, b) => Number(b.level === "urgente") - Number(a.level === "urgente"));
  return { status: findings[0]?.level ?? "ok", findings, reminders, attacks, totalAttempts, admin };
}
