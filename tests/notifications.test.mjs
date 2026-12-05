import { projectRequire } from "./_project-require.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const require = projectRequire(import.meta.url);

function load(file, mocks = {}, globals = {}) {
  const output = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  vm.runInNewContext(output, { exports, AbortSignal, console: { error() {}, info() {} }, ...globals, require: (id) => id in mocks ? mocks[id] : require(id) });
  return exports;
}
const time = load("src/lib/time.ts");
const searchText = load("src/lib/search-text.ts");
const shop = { id: "shop", timezone: "America/Bogota", plan: "PRO", trialEndsAt: null, paidUntil: new Date("2999-01-01") };
for (const role of ["STAFF", "OWNER"]) {
  test(`${role}: consulta y lectura solo afectan a su barbero y barbería`, async () => {
    const rows = [
      { id: "own", shopId: "shop", barberId: "mine", readAt: null },
      { id: "other", shopId: "shop", barberId: "other", readAt: null },
      { id: "foreign", shopId: "foreign", barberId: "mine", readAt: null },
    ].map((r) => ({ ...r, type: "NEW_BOOKING", createdAt: new Date(), appointment: { startsAt: new Date("2026-11-05T02:00:00Z"), customer: { name: "Cliente" }, service: { name: "Corte" } } }));
    const match = (row, where) => Object.entries(where).every(([key, value]) => row[key] === value);
    const api = load("src/app/actions/notifications.ts", {
      "@/lib/auth": { requireShop: async () => ({ shop, role, isOwner: role === "OWNER", barberId: "mine" }) },
      "@/lib/time": time,
      "@/lib/db": { db: { notification: {
        findMany: async ({ where, take, orderBy }) => { assert.equal(take, 20); assert.ok(orderBy); return rows.filter((r) => match(r, where)); },
        count: async ({ where }) => rows.filter((r) => match(r, where)).length,
        updateMany: async ({ where, data }) => { const selected = rows.filter((r) => match(r, where)); selected.forEach((r) => Object.assign(r, data)); return { count: selected.length }; },
      } } },
    });
    const result = await api.getNotifications();
    assert.equal(result.unread, 1);
    assert.equal(result.items.length, 1);
    assert.equal(result.items[0].day, "2026-11-04");
    await api.markNotificationRead("other");
    await api.markNotificationRead("foreign");
    assert.equal(rows[1].readAt, null);
    assert.equal(rows[2].readAt, null);
    await api.markNotificationRead("own");
    assert.ok(rows[0].readAt);
    rows[0].readAt = null;
    await api.markAllNotificationsRead();
    assert.ok(rows[0].readAt);
    assert.equal(rows[1].readAt, null);
    assert.equal(rows[2].readAt, null);
  });
}

test("Sin barbero vinculado no se consulta ni se modifica ningún aviso", async () => {
  const api = load("src/app/actions/notifications.ts", { "@/lib/auth": { requireShop: async () => ({ shop, barberId: null }) }, "@/lib/db": { db: {} }, "@/lib/time": time });
  assert.equal((await api.getNotifications()).unread, 0);
  await api.markNotificationRead("other");
  await api.markAllNotificationsRead();
});

test("WhatsApp usa plantilla, destinatario y cinco parámetros en hora local", async () => {
  for (const type of ["NEW_BOOKING", "CLIENT_CANCELLED", "MANUAL_BY_OWNER"]) {
    let payload;
    const api = load("src/lib/notify.ts", { "server-only": {}, "@/lib/time": time }, {
      process: { env: { WHATSAPP_TOKEN: "test", WHATSAPP_PHONE_NUMBER_ID: "phone", WHATSAPP_TEMPLATE_BARBER_NEW: "nueva", WHATSAPP_TEMPLATE_BARBER_CANCEL: "cancelada" } },
      fetch: async (_url, request) => { payload = JSON.parse(request.body); return { ok: true }; },
    });
    await api.sendBarberNotice({ type, barberPhone: "+573001234567", barberName: "Andrés", customerName: "Cliente", serviceName: "Corte", startsAt: new Date("2026-11-05T02:00:00Z"), timezone: shop.timezone });
    assert.equal(payload.to, "573001234567");
    assert.equal(payload.template.name, type === "CLIENT_CANCELLED" ? "cancelada" : "nueva");
    assert.deepEqual(payload.template.components[0].parameters.map((p) => p.text), ["Andrés", "Cliente", "Corte", "miércoles 4 de noviembre", "21:00"]);
  }
});

test("El aviso se guarda sin cuenta vinculada y el fallo de WhatsApp queda contenido", async () => {
  let saved;
  let callback;
  const api = load("src/lib/barber-notifications.ts", {
    "server-only": {}, "next/server": { after: (fn) => { callback = fn; } },
    "@/lib/notify": { sendBarberNotice: async () => { throw new Error("red caída"); } },
    "@/lib/push": { sendPushToUser: async () => {} },
    "@/lib/db": { db: {
      notification: { create: async ({ data }) => { saved = data; } },
      barber: { findUnique: async () => ({ phone: "+573001234567", name: "Andrés" }) },
      appointment: { findUnique: async () => ({ barber: { phone: "+573001234567", name: "Andrés", userId: null }, customer: { name: "Cliente" }, service: { name: "Corte" }, shop, startsAt: new Date() }) },
    } },
  });
  await api.notifyBarber({ id: "appointment", shopId: "shop", barberId: "assigned" }, "NEW_BOOKING");
  assert.equal(saved.barberId, "assigned");
  assert.equal(saved.appointmentId, "appointment");
  await assert.doesNotReject(callback);
});

test("El profesional STAFF en pausa no recibe datos del cliente por push ni WhatsApp", async () => {
  let callback;
  const sent = [];
  const api = load("src/lib/barber-notifications.ts", {
    "server-only": {}, "next/server": { after: fn => { callback = fn; } },
    "@/lib/notify": { sendBarberNotice: async () => { sent.push("WhatsApp"); } },
    "@/lib/push": { sendPushToUser: async () => { sent.push("push"); } },
    "@/lib/db": { db: {
      notification: { create: async () => {} },
      barber: { findUnique: async () => ({ userId: "prof", phone: "+573001234567" }) },
      membership: { findUnique: async ({ where }) =>
        ({ role: where.userId_shopId.userId === "prof" && where.userId_shopId.shopId === shop.id ? "STAFF" : "OWNER" }) },
      appointment: { findUnique: async () => ({ shop: { ...shop, plan: "BASICO" }, customer: { name: "Laura" }, service: { name: "Corte" }, startsAt: new Date() }) },
    } },
  });
  await api.notifyBarber({ id: "cita", shopId: shop.id, barberId: "barbero" }, "NEW_BOOKING");
  await callback();
  assert.deepEqual(sent, []);
});

for (const phone of [null, "+573001234567"]) {
  test(`El push llega al profesional aunque WhatsApp falle o no exista: phone=${phone ?? "ninguno"}`, async () => {
    let callback;
    let pushed;
    const api = load("src/lib/barber-notifications.ts", {
      "server-only": {}, "next/server": { after: (fn) => { callback = fn; } },
      "@/lib/notify": { sendBarberNotice: async () => { throw new Error("red caída"); } },
      "@/lib/push": { sendPushToUser: async (userId, payload) => { pushed = { userId, payload }; } },
      "@/lib/db": { db: {
        notification: { create: async () => {} },
        barber: { findUnique: async () => ({ phone, name: "Andrés", userId: "user-andres" }) },
        appointment: { findUnique: async () => ({ customer: { name: "Laura" }, service: { name: "Corte" }, shop, startsAt: new Date("2026-11-13T15:30:00Z") }) },
      } },
    });
    await api.notifyBarber({ id: "appointment", shopId: "shop", barberId: "assigned" }, "NEW_BOOKING");
    await assert.doesNotReject(callback);
    assert.equal(pushed.userId, "user-andres");
    assert.equal(pushed.payload.title, "Reserva nueva");
    assert.equal(pushed.payload.tag, "appointment");
    assert.match(pushed.payload.body, /Laura · Corte/);
  });
}

for (const count of [0, 1]) {
  test(`Cancelar crea aviso solo si cambió una cita: count=${count}`, async () => {
    let notices = 0;
    const api = load("src/app/cita/[token]/actions.ts", {
      "@/lib/availability": {}, "@/lib/reschedule": {}, "@/lib/rate-limit": {}, "@/lib/time": {},
      "next/cache": { revalidatePath() {} },
      "@/lib/db": { db: { appointment: { updateMany: async () => ({ count }), findUnique: async () => ({ id: "appointment", shopId: "shop", barberId: "mine" }) } } },
      "@/lib/barber-notifications": { notifyBarber: async () => { notices++; } },
    });
    await api.cancelByToken("a-long-random-token");
    assert.equal(notices, count);
  });
}

test("Un fallo al guardar el aviso no falla la reserva y WhatsApp se difiere", async () => {
  const deferred = [];
  let sent = 0;
  const db = {
    notification: { create: async () => { throw new Error("BD de avisos no disponible"); } },
    appointment: { create: async () => ({ id: "appointment", shopId: shop.id, barberId: "assigned", manageToken: "token" }), findUnique: async () => ({ startsAt: new Date(), shop, barber: { name: "Andrés", phone: "+573001234567" }, customer: { name: "Cliente" }, service: { name: "Corte" } }) },
    service: { findFirst: async () => ({ id: "service", durationMin: 30, priceCents: 100 }) },
    barber: { findMany: async () => [{ id: "assigned" }], findUnique: async () => ({ phone: "+573001234567", name: "Andrés" }) },
    customer: { upsert: async () => ({ id: "customer" }), updateMany: async () => ({ count: 0 }) },
    $queryRaw: async () => [],
  };
  db.appointment.count = async () => 0;
  db.$transaction = (fn) => fn(db);
  const helper = load("src/lib/barber-notifications.ts", { "server-only": {}, "@/lib/db": { db }, "next/server": { after: (fn) => deferred.push(fn) }, "@/lib/notify": { sendBarberNotice: async () => { sent++; } }, "@/lib/push": { sendPushToUser: async () => {} } });
  const start = new Date("2026-11-05T15:00:00Z");
  const api = load("src/lib/booking.ts", { "server-only": {}, "@/lib/search-text": searchText, "@/lib/db": { db, isOverlapError: () => false }, "@/lib/time": time, "@/lib/availability": { getDaySlots: async () => [{ start: start.toISOString(), barberIds: ["assigned"] }] }, "@/lib/barber-notifications": helper });
  assert.equal((await api.bookAppointment(shop, { serviceId: "service", barberId: null, start, name: "Cliente", phone: "+573001234567", privacyAccepted: true })).ok, true);
  assert.equal(sent, 0);
  assert.equal(deferred.length, 1);
  await deferred[0]();
  assert.equal(sent, 1);
});

test("Sin teléfono el recordatorio no intenta WhatsApp", async () => {
  let requests = 0;
  const api = load("src/lib/notify.ts", { "server-only": {}, "@/lib/time": time }, {
    process: { env: { WHATSAPP_TOKEN: "test", WHATSAPP_PHONE_NUMBER_ID: "phone" } },
    fetch: async () => { requests++; return { ok: true }; },
  });
  const results = await api.sendReminder({ customerPhone: null, customerEmail: null });
  assert.equal(results.length, 0);
  assert.equal(requests, 0);
});

test("El cron solo consulta y reclama citas ONLINE", async () => {
  let query;
  let claim;
  let sent = 0;
  const api = load("src/app/api/cron/reminders/route.ts", {
    "@/generated/prisma/client": { Prisma: { sql: require("@prisma/client/runtime/client").sqltag } },
    "@/lib/db": { db: { $queryRaw: async q => { query = q; return [{ id: "online" }]; }, appointment: {
      findMany: async ({ where }) => {
        assert.deepEqual(Array.from(where.id.in), ["online"]);
        return [{ id: "online", startsAt: new Date(Date.now() + 3600000), shop: { reminderHours: 24 }, customer: {}, service: {}, barber: {} }];
      },
      updateMany: async ({ where }) => { claim = where; return { count: 1 }; },
    } } },
    "@/lib/notify": { sendReminder: async () => { sent++; return [{ ok: true }]; } },
  }, { process: { env: { CRON_SECRET: "secreto-de-prueba-largo" } }, Buffer, Response, URL });
  const response = await api.GET(new Request("https://example.test/api/cron/reminders", { headers: { authorization: "Bearer secreto-de-prueba-largo" } }));
  assert.equal(response.status, 200);
  assert.match(query.text, /a.source = 'ONLINE'/);
  assert.equal(claim.source, "ONLINE");
  assert.equal(sent, 1);
});
