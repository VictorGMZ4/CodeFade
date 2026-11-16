import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { buildPushPayload, getVapidConfig } = require("@/lib/push-payload");
const notice = {
  appointmentId: "appointment-1", customerName: "Laura", serviceName: "Corte + barba",
  startsAt: new Date("2026-11-13T15:30:00Z"), timezone: "America/Bogota",
  customerPhone: "+573001234567",
};

for (const [type, title] of [
  ["NEW_BOOKING", "Reserva nueva"], ["MANUAL_BY_OWNER", "Reserva del dueño"],
  ["CLIENT_CANCELLED", "Cancelada"], ["CLIENT_RESCHEDULED", "Reserva reprogramada"],
]) {
  test(`Push ${type}: contrato, hora local y sin teléfono`, () => {
    const payload = buildPushPayload({ ...notice, type });
    assert.deepEqual(Object.keys(payload).sort(), ["body", "tag", "title", "url"]);
    assert.equal(payload.title, title);
    assert.match(payload.body, /Laura · Corte \+ barba · vie 13 nov, 10:30/);
    assert.equal(payload.url, "/panel?dia=2026-11-13");
    assert.equal(payload.tag, "appointment-1");
    assert.ok(!JSON.stringify(payload).includes("3001234567"));
  });
}

test("Reprogramar incluye el día y la hora anterior sin perder la nueva", () => {
  const payload = buildPushPayload({ ...notice, type: "CLIENT_RESCHEDULED", previousStartsAt: new Date("2026-11-12T14:00:00Z") });
  assert.match(payload.body, /vie 13 nov, 10:30/);
  assert.match(payload.body, /Antes: jue 12 nov, 09:00/);
});

test("El enlace usa el día local, incluso al cruzar medianoche UTC", () => {
  const payload = buildPushPayload({ ...notice, type: "NEW_BOOKING", startsAt: new Date("2026-11-14T02:00:00Z") });
  assert.equal(payload.url, "/panel?dia=2026-11-13");
  assert.match(payload.body, /21:00/);
});

test("Nombres largos se acortan y teléfonos incrustados no llegan al push", () => {
  const payload = buildPushPayload({ ...notice, type: "CLIENT_RESCHEDULED", customerName: "Laura +57 300 123 4567", serviceName: "Corte ".repeat(80), previousStartsAt: new Date("2026-11-12T14:00:00Z") });
  assert.ok(payload.body.length < 200);
  assert.doesNotMatch(payload.body, /300|123|4567/);
  assert.match(payload.body, /Antes: jue 12 nov, 09:00/);
});

const env = { NEXT_PUBLIC_VAPID_PUBLIC_KEY: "public", VAPID_PRIVATE_KEY: "private", VAPID_SUBJECT: "mailto:push@example.test" };
test("VAPID requiere las tres variables y no acepta valores vacíos", () => {
  assert.equal(getVapidConfig(env).subject, "mailto:push@example.test");
  assert.equal(getVapidConfig(env).publicKey, "public");
  assert.equal(getVapidConfig(env).privateKey, "private");
  for (const key of Object.keys(env)) {
    for (const value of [undefined, "", "   "]) assert.equal(getVapidConfig({ ...env, [key]: value }), null);
  }
});
