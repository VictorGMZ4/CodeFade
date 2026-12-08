import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { summarizeCronRun: summarize } = require("@/lib/cron-summary");
// El módulo corre en otro contexto: se copia para comparar arreglos con deepEqual.
const summarizeCronRun = (value) => JSON.parse(JSON.stringify(summarize(value)));

test("Resume una ejecución completa con fallos de cita y de volver", () => {
  const s = summarizeCronRun({
    checked: 4, sent: 3, failures: [{ id: "a1", detail: "WhatsApp 400" }],
    returnReminders: { sent: 2, failures: [{ id: "b1" }] }, cleaned: { rateLimitHits: 0 },
  });
  assert.equal(s.checked, 4);
  assert.equal(s.sent, 3);
  assert.equal(s.returnSent, 2);
  assert.deepEqual(s.failures.map((f) => [f.id, f.kind]), [["a1", "cita"], ["b1", "volver"]]);
  assert.equal(s.failures[0].detail, "WhatsApp 400");
  assert.deepEqual(s.problems, []);
});

test("Reporta el error de los recordatorios para volver y de la limpieza", () => {
  const s = summarizeCronRun({ checked: 0, sent: 0, failures: [], returnReminders: { error: "falló volver" }, cleaned: { error: "falló limpiar" } });
  assert.deepEqual(s.problems, ["falló volver", "falló limpiar"]);
  assert.equal(s.returnSent, 0);
});

test("No lanza con datos vacíos o raros", () => {
  for (const value of [null, undefined, {}, [], "x", { failures: "no", returnReminders: [1] }]) {
    const s = summarizeCronRun(value);
    assert.equal(s.checked, 0);
    assert.deepEqual(s.failures, []);
  }
});
