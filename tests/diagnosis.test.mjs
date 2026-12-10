import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { diagnose } = require("@/lib/diagnosis");
const now = new Date("2026-01-10T12:00:00Z");
const input = (changes) => ({
  now, databaseOk: true, lastReminderRunAt: now, reminderRuns: [], rateLimitHits: [], adminCodes: [], ...changes,
});
const run = (changes) => JSON.parse(JSON.stringify(diagnose(input(changes))));
const ago = (minutes) => new Date(now.getTime() - minutes * 60_000);

test("Todo en orden, incluso con listas vacías", () => {
  assert.deepEqual(run(), {
    status: "ok", findings: [], attacks: [], totalAttempts: 0,
    reminders: { runs: 0, failedRuns: 0, sent: 0, returnSent: 0, failures: 0, minutesSinceLastRun: 0 },
    admin: { codesRequested: 0, wrongAttempts: 0, exhaustedCodes: 0 },
  });
});

test("Una base caída requiere atención urgente", () => {
  const result = run({ databaseOk: false });
  assert.equal(result.status, "urgente");
  assert.deepEqual(result.findings, [{ level: "urgente", area: "base", message: "La base de datos no responde." }]);
});

test("Distingue la primera ejecución pendiente de un atraso en minutos u horas", () => {
  const never = run({ lastReminderRunAt: null });
  assert.equal(never.status, "urgente");
  assert.equal(never.reminders.minutesSinceLastRun, null);
  assert.match(never.findings[0].message, /nunca se han ejecutado/);
  assert.equal(run({ lastReminderRunAt: ago(60) }).status, "ok");
  for (const [minutes, duration] of [[61, "61 minutos"], [119, "119 minutos"], [120, "2 horas"], [155, "3 horas"]]) {
    const result = run({ lastReminderRunAt: ago(minutes) });
    assert.equal(result.status, "urgente");
    assert.equal(result.reminders.minutesSinceLastRun, minutes);
    assert.ok(result.findings[0].message.includes(duration));
  }
});

test("Suma envíos y fallos de todos los resúmenes guardados", () => {
  const result = run({ reminderRuns: [
    { ok: true, summary: { sent: 4, returnReminders: { sent: 1 } } },
    { ok: false, summary: { sent: 2, failures: [{}], returnReminders: { sent: 3, failures: [{}] } } },
    { ok: true, summary: null },
  ] });
  assert.deepEqual(result.reminders, { runs: 3, failedRuns: 1, sent: 6, returnSent: 4, failures: 2, minutesSinceLastRun: 0 });
  assert.equal(result.findings[0].message, "1 ejecución de recordatorios tuvo fallos (2 envíos fallidos).");
});

test("Suma los grupos por tipo y ordena los tipos con actividad", () => {
  const result = run({ rateLimitHits: [
    { type: "login:email-ip", perKey: 5, keys: 1 }, { type: "login:email-ip", perKey: 7, keys: 1 },
    { type: "constructor", perKey: 13, keys: 1 }, { type: "sin-uso", perKey: 0, keys: 4 },
  ] });
  assert.equal(result.totalAttempts, 25);
  assert.deepEqual(result.attacks, [
    { type: "constructor", label: "Otro (constructor)", attempts: 13, sources: 1, maxFromOne: 13, limit: null, overLimitSources: 0, sensitive: false },
    { type: "login:email-ip", label: "Ingreso (correo + IP)", attempts: 12, sources: 2, maxFromOne: 7, limit: 5, overLimitSources: 1, sensitive: true },
  ]);
  assert.equal(result.status, "revisar");
  assert.equal(result.findings[0].message, "Ingreso (correo + IP): 1 origen superó el límite (máximo 7 intentos de uno solo).");
});

test("Solo eleva a urgente con tres o más orígenes sensibles sobre el límite", () => {
  for (const [type, sources, status] of [["signup:ip", 2, "revisar"], ["signup:ip", 3, "urgente"], ["book:ip", 3, "revisar"]]) {
    const rateLimitHits = [{ type, perKey: 11, keys: sources }];
    assert.equal(run({ rateLimitHits }).status, status);
  }
});

test("El pico de actividad comienza al superar 2000 intentos", () => {
  const hits = (count) => run({ rateLimitHits: [{ type: "otro:tipo", perKey: count, keys: 1 }] });
  assert.equal(hits(2000).status, "ok");
  assert.deepEqual(hits(2001).findings, [{ level: "revisar", area: "ataques", message: "Pico de actividad: 2001 intentos registrados en 24 h." }]);
});

test("Descuenta el acierto y distingue códigos agotados de intentos fallidos", () => {
  const used = { attempts: 5, usedAt: now, expiresAt: ago(5) };
  const result = run({ adminCodes: [used, { ...used, attempts: 0 }] });
  assert.deepEqual(result.admin, { codesRequested: 2, wrongAttempts: 4, exhaustedCodes: 0 });
  assert.equal(result.status, "revisar");
  assert.equal(result.findings[0].message, "Hubo 4 intentos fallidos con el código de administrador.");
  const exhausted = run({ adminCodes: [used, { ...used, usedAt: null }] });
  assert.deepEqual(exhausted.admin, { codesRequested: 2, wrongAttempts: 9, exhaustedCodes: 1 });
  assert.deepEqual(exhausted.findings, [{ level: "urgente", area: "administrador", message: "Alguien agotó los intentos de 1 código de administrador." }]);
});

test("Prioriza los hallazgos urgentes sin cambiar la entrada", () => {
  const data = input({
    reminderRuns: [{ ok: false, summary: { failures: [{}] } }],
    rateLimitHits: [{ type: "book:ip", perKey: 12, keys: 1 }, { type: "reset:ip", perKey: 22, keys: 1 }],
    adminCodes: [{ attempts: 6, usedAt: null, expiresAt: ago(10) }],
  });
  const before = structuredClone(data);
  const result = JSON.parse(JSON.stringify(diagnose(data)));
  assert.deepEqual(result.findings.map((f) => f.level), ["urgente", "revisar", "revisar", "revisar"]);
  assert.deepEqual(data, before);
});

test("Un tipo desconocido solo muestra su primer segmento", () => {
  const result = run({ rateLimitHits: [{ type: "nuevo:ana@correo.co", perKey: 2, keys: 1 }, { type: "nuevo:1.2.3.4", perKey: 3, keys: 2 }] });
  assert.deepEqual(result.attacks.map((a) => [a.type, a.label, a.attempts, a.sources]), [["nuevo", "Otro (nuevo)", 8, 3]]);
  assert.doesNotMatch(JSON.stringify(result), /ana@correo|1\.2\.3\.4/);
});
