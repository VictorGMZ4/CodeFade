import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
function load(file, mocks) {
  const exports = {};
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  vm.runInNewContext(outputText, { exports, Date, Error, require: id => id in mocks ? mocks[id] : require(id) });
  return exports;
}

test("Solo envía tras reclamar una visita con plan y no reintenta un fallo total", async () => {
  const now = new Date("2026-12-07T12:00:00Z");
  const rows = ["sin-plan", "perdida", "fallo", "enviada"].map(id => ({
    id, plan: id === "sin-plan" ? "BASICO" : "EQUIPO", slug: "pelu", serviceId: "corte",
    manageToken: id, customerName: "Ana", customerEmail: "ana@example.test", shopName: "Pelu", serviceName: "Corte",
  }));
  const writes = [], messages = [];
  const api = load("src/lib/return-reminders.ts", {
    "server-only": {}, "@/generated/prisma/client": { Prisma: { sql: () => ({}), join: x => x } },
    "@/lib/db": { db: { $queryRaw: async () => rows, appointment: {
      updateMany: async query => { writes.push(query); return { count: Number(query.where.id !== "perdida") }; },
    } } },
    "@/lib/notify": { sendReturnReminder: async data => {
      messages.push(data);
      return data.optOutUrl.endsWith("/fallo") ? [{ ok: false, detail: "sin red" }] : [{ ok: false }, { ok: true }];
    } },
  });
  const result = await api.sendReturnReminders(now, "https://app.test/");
  assert.equal(result.sent, 1);
  assert.deepEqual(Array.from(result.failures, f => [f.id, f.detail]), [["fallo", "sin red"]]);
  assert.deepEqual(writes.map(q => [q.where.id, q.where.returnReminderSentAt, q.data.returnReminderSentAt]),
    [["perdida", null, now], ["fallo", null, now], ["enviada", null, now]]);
  assert.deepEqual(messages.map(m => [m.bookingUrl, m.optOutUrl]), [
    ["https://app.test/b/pelu?servicio=corte", "https://app.test/baja/fallo"],
    ["https://app.test/b/pelu?servicio=corte", "https://app.test/baja/enviada"],
  ]);
});

test("La baja valida el enlace y el límite por IP antes de modificar al cliente", async () => {
  const token = "abcdefghijklmnop";
  const limits = [], writes = [], reads = [];
  let limited = true;
  const api = load("src/app/baja/[token]/actions.ts", {
    "@/lib/rate-limit": { clientIp: async () => "ip", consume: async key => { limits.push(key); return { limited }; }, RATE_LIMIT_MESSAGE: "Espera." },
    "@/lib/db": { db: {
      appointment: { findUnique: async query => { reads.push(query.where.manageToken); return { customerId: "ana" }; } },
      customer: { updateMany: async query => writes.push(query) },
    } },
  });
  assert.ok((await api.optOut("malo")).error);
  assert.equal((await api.optOut(token)).error, "Espera.");
  assert.deepEqual(reads, []);
  assert.deepEqual(writes, []);
  limited = false;
  assert.equal((await api.optOut(token)).ok, true);
  assert.deepEqual(limits, ["baja:ip:ip", "baja:ip:ip"]);
  assert.deepEqual(reads, [token]);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].where.id, "ana");
  assert.equal(writes[0].where.returnRemindersOffAt, null);
  assert.ok(writes[0].data.returnRemindersOffAt instanceof Date);
});
