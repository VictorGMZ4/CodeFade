import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { renderDiagnosisEmail } = require("@/lib/diagnosis-email");

const base = {
  status: "ok",
  findings: [],
  reminders: { runs: 96, failedRuns: 0, sent: 12, returnSent: 3, failures: 0, minutesSinceLastRun: 4 },
  attacks: [],
  totalAttempts: 0,
  admin: { codesRequested: 0, wrongAttempts: 0, exhaustedCodes: 0 },
};
const opts = { dateLabel: "jueves 10 de diciembre, 06:00", adminUrl: "https://example.co/admin" };

test("Informe sin hallazgos: asunto en orden y cifras de recordatorios", () => {
  const { subject, html } = renderDiagnosisEmail(base, opts);
  assert.match(subject, /Todo en orden/);
  assert.match(html, /No se encontraron ataques ni fallas/);
  assert.match(html, /enviados: 12/);
  assert.match(html, /hace 4 min/);
  assert.match(html, /https:\/\/example\.co\/admin/);
});

test("Informe urgente: lista hallazgos y la tabla de intentos", () => {
  const d = {
    ...base,
    status: "urgente",
    findings: [{ level: "urgente", area: "ataques", message: "Ingreso (por IP): 4 orígenes superaron el límite." }],
    attacks: [{ type: "login:ip", label: "Ingreso (por IP)", attempts: 300, sources: 6, maxFromOne: 90, limit: 20, overLimitSources: 4, sensitive: true }],
    totalAttempts: 300,
  };
  const { subject, html } = renderDiagnosisEmail(d, opts);
  assert.match(subject, /urgente/);
  assert.match(html, /🔴 Urgente/);
  assert.match(html, /Ingreso \(por IP\)<\/td>/);
  assert.match(html, /Total: 300 intentos/);
});

test("Escapa el texto para que no se pueda inyectar HTML", () => {
  const d = { ...base, status: "revisar", findings: [{ level: "revisar", area: "ataques", message: "<script>x</script>" }] };
  const { html } = renderDiagnosisEmail(d, opts);
  assert.doesNotMatch(html, /<script>/);
});

test("Sin ejecuciones de recordatorios muestra «nunca»", () => {
  const d = { ...base, reminders: { ...base.reminders, minutesSinceLastRun: null } };
  assert.match(renderDiagnosisEmail(d, opts).html, /Última ejecución: nunca/);
});
