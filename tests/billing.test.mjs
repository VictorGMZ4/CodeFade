import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { billingStatus, extendPaidUntil, barberLimitError, trialEnd, TRIAL_DAYS, PLANS } = require("@/lib/billing");

const now = new Date("2026-11-12T15:00:00Z");
const day = 24 * 60 * 60 * 1000;
const at = (days) => new Date(now.getTime() + days * day);

test("La prueba acepta reservas, no limita profesionales y cuenta los días", () => {
  const s = billingStatus({ plan: "BASICO", trialEndsAt: at(3.5), paidUntil: null }, now);
  assert.equal(s.state, "TRIAL");
  assert.equal(s.daysLeft, 4);
  assert.equal(s.canAcceptBookings, true);
  assert.equal(s.maxBarbers, null);
});

test("Sin prueba ni pago vigente se pausan las reservas y aplica el límite del plan", () => {
  for (const shop of [{ trialEndsAt: at(-1), paidUntil: null }, { trialEndsAt: null, paidUntil: null }, { trialEndsAt: at(-30), paidUntil: at(-1) }]) {
    const s = billingStatus({ plan: "EQUIPO", barberSeats: 5, ...shop }, now);
    assert.equal(s.state, "EXPIRED");
    assert.equal(s.canAcceptBookings, false);
    assert.equal(s.maxBarbers, 5);
  }
});

test("El pago manda sobre la prueba y usa el límite del plan", () => {
  const s = billingStatus({ plan: "INDIVIDUAL", trialEndsAt: at(10), paidUntil: at(20) }, now);
  assert.equal(s.state, "ACTIVE");
  assert.equal(s.maxBarbers, 1);
  assert.equal(billingStatus({ plan: "PRO", barberSeats: 12, trialEndsAt: null, paidUntil: at(1) }, now).maxBarbers, 12);
});

test("El negocio demo siempre está activo", () => {
  const s = billingStatus({ plan: "BASICO", trialEndsAt: null, paidUntil: null, isDemo: true }, now);
  assert.equal(s.canAcceptBookings, true);
  assert.equal(s.maxBarbers, null);
});

test("Registrar un pago suma meses al periodo vigente o cuenta desde hoy si venció", () => {
  assert.equal(extendPaidUntil(new Date("2026-12-10T00:00:00Z"), 1, now).toISOString(), "2027-01-10T00:00:00.000Z");
  assert.equal(extendPaidUntil(at(-5), 1, now).toISOString(), "2026-12-12T15:00:00.000Z");
  assert.equal(extendPaidUntil(null, 12, now).toISOString(), "2027-11-12T15:00:00.000Z");
  // 31 de enero + 1 mes = último día de febrero, no 3 de marzo.
  assert.equal(extendPaidUntil(null, 1, new Date("2027-01-31T12:00:00Z")).toISOString(), "2027-02-28T12:00:00.000Z");
});

test("El límite de profesionales avisa solo al llegar al tope", () => {
  const solo = billingStatus({ plan: "INDIVIDUAL", trialEndsAt: null, paidUntil: at(5) }, now);
  assert.equal(barberLimitError(solo, "INDIVIDUAL", 0), null);
  assert.match(barberLimitError(solo, "INDIVIDUAL", 1), /Individual permite 1 profesional activo\./);
  const trial = billingStatus({ plan: "BASICO", trialEndsAt: at(5), paidUntil: null }, now);
  assert.equal(barberLimitError(trial, "BASICO", 40), null);
});

test("La prueba dura 14 días y los planes van de menor a mayor", () => {
  assert.equal(TRIAL_DAYS, 14);
  assert.equal(trialEnd(now).getTime() - now.getTime(), 14 * day);
  assert.ok(PLANS.INDIVIDUAL.priceCop < PLANS.BASICO.priceCop && PLANS.BASICO.priceCop < PLANS.EQUIPO.priceCop && PLANS.EQUIPO.priceCop < PLANS.PRO.priceCop);
});

import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

test("Solo los correos de ADMIN_EMAILS son administradores", () => {
  const { isAdminEmail } = require("@/lib/admin");
  const before = process.env.ADMIN_EMAILS;
  process.env.ADMIN_EMAILS = " Jefe@Correo.com , otro@correo.com ";
  assert.equal(isAdminEmail("jefe@correo.com"), true);
  assert.equal(isAdminEmail("JEFE@correo.com"), true);
  assert.equal(isAdminEmail("intruso@correo.com"), false);
  process.env.ADMIN_EMAILS = "";
  assert.equal(isAdminEmail(""), false);
  process.env.ADMIN_EMAILS = before ?? "";
});

function adminActions(shop, writes) {
  const output = ts.transpileModule(fs.readFileSync("src/app/actions/admin.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  const db = { barber: { count: async () => shop.activeBarbers ?? 1 }, shop: {
    findUnique: async () => ({ ...shop }),
    // Simula la condición: solo escribe si el estado sigue igual al leído.
    updateMany: async ({ where, data }) => {
      const same = +(where.billingExemptAt ?? 0) === +(shop.billingExemptAt ?? 0) && where.plan === shop.plan && +(where.paidUntil ?? 0) === +(shop.paidUntil ?? 0) && +(where.trialEndsAt ?? 0) === +(shop.trialEndsAt ?? 0);
      if (!same) return { count: 0 };
      Object.assign(shop, data); writes.push(data); return { count: 1 };
    },
  } };
  const mocks = {
    "@/lib/auth": { requireAdmin: async () => ({ id: "admin", email: "admin@test.com" }) }, "@/lib/db": { db }, "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect: (path) => { throw new Error(`REDIRECT:${path}`); } },
    "@/lib/account-deletion": { deleteShopAsAdmin: async () => {} },
    "@/lib/admin-audit": { logAdminAction: async (entry) => { (shop.audit ??= []).push(entry); } },
  };
  vm.runInNewContext(output, { exports, Date, require: (id) => mocks[id] ?? require(id) });
  return exports;
}
const adminForm = (values) => { const f = new FormData(); for (const [k, v] of Object.entries(values)) f.set(k, v); return f; };

test("Un doble clic en Registrar pago suma un solo mes y el demo no se toca", async () => {
  const { billingVersion } = require("@/lib/billing");
  const shop = { plan: "BASICO", paidUntil: null, trialEndsAt: at(2), isDemo: false };
  const writes = [];
  const api = adminActions(shop, writes);
  const values = { op: "activate", shopId: "s", plan: "EQUIPO", months: "1", barbers: "4", version: billingVersion(shop) };
  await api.updateShopBilling(adminForm(values));
  await api.updateShopBilling(adminForm(values));
  assert.equal(writes.length, 1);
  assert.equal(shop.plan, "EQUIPO");
  assert.equal(shop.barberSeats, 4);

  const demo = { plan: "BASICO", paidUntil: null, trialEndsAt: null, isDemo: true };
  const demoWrites = [];
  await adminActions(demo, demoWrites).updateShopBilling(adminForm({ op: "pause", shopId: "d", version: billingVersion(demo) }));
  assert.equal(demoWrites.length, 0);
});

test("El administrador no registra pagos por menos profesionales de los activos ni fuera del plan", async () => {
  const { billingVersion } = require("@/lib/billing");
  for (const [plan, barbers] of [["EQUIPO", "3"], ["BASICO", "9"], ["INDIVIDUAL", "1"]]) {
    const shop = { plan: "INDIVIDUAL", paidUntil: null, trialEndsAt: at(2), isDemo: false, activeBarbers: 5 };
    const writes = [];
    await adminActions(shop, writes).updateShopBilling(adminForm({ op: "activate", shopId: "s", plan, months: "1", barbers, version: billingVersion(shop) }));
    assert.equal(writes.length, 0, `${plan} con ${barbers}`);
  }
});

test("El plan cortesía no vence, acepta reservas y usa el límite de su plan", () => {
  const s = billingStatus({ plan: "EQUIPO", trialEndsAt: at(-30), paidUntil: at(-10), billingExemptAt: at(-5) }, now);
  assert.equal(s.state, "EXEMPT");
  assert.equal(s.canAcceptBookings, true);
  assert.equal(s.endsAt, null);
  // Sin cantidad pagada, la cortesía usa el máximo de su plan.
  assert.equal(s.maxBarbers, 15);
  // El demo manda sobre la exención.
  assert.equal(billingStatus({ plan: "BASICO", trialEndsAt: null, paidUntil: null, billingExemptAt: at(-1), isDemo: true }, now).state, "DEMO");
});

test("La cortesía da solo las funciones de su plan", () => {
  const { featureShop, hasFeature } = require("@/lib/plan-features");
  const basic = featureShop({ plan: "BASICO", trialEndsAt: null, paidUntil: null, billingExemptAt: at(-1) }, now);
  assert.equal(hasFeature(basic, "gallery"), false);
  const team = featureShop({ plan: "EQUIPO", trialEndsAt: null, paidUntil: null, billingExemptAt: at(-1) }, now);
  assert.equal(hasFeature(team, "gallery"), true);
  assert.equal(hasFeature(team, "metricsFull"), false);
});

test("Dar y quitar cortesía se aplica una vez, guarda el motivo y queda en el historial", async () => {
  const { billingVersion } = require("@/lib/billing");
  const shop = { name: "Negocio", plan: "BASICO", paidUntil: null, trialEndsAt: at(-3), isDemo: false, billingExemptAt: null };
  const writes = [];
  const api = adminActions(shop, writes);
  const give = { op: "exempt", shopId: "s", plan: "PRO", note: "Aliado", version: billingVersion(shop) };
  await api.updateShopBilling(adminForm(give));
  assert.equal(shop.plan, "PRO");
  assert.ok(shop.billingExemptAt instanceof Date);
  assert.equal(shop.billingExemptNote, "Aliado");
  // Un doble clic con la versión vieja no repite el cambio.
  await api.updateShopBilling(adminForm(give));
  assert.equal(writes.length, 1);
  assert.equal(billingStatus(shop, new Date()).state, "EXEMPT");

  await api.updateShopBilling(adminForm({ op: "unexempt", shopId: "s", version: billingVersion(shop) }));
  assert.equal(shop.billingExemptAt, null);
  assert.equal(billingStatus(shop, new Date()).state, "EXPIRED");
  assert.deepEqual(shop.audit.map((e) => e.action), ["shop.exempt", "shop.unexempt"]);
  assert.equal(shop.audit[0].adminEmail, "admin@test.com");
});

test("Dar cortesía exige un motivo", async () => {
  const { billingVersion } = require("@/lib/billing");
  const shop = { name: "N", plan: "BASICO", paidUntil: null, trialEndsAt: null, isDemo: false, billingExemptAt: null };
  const writes = [];
  await adminActions(shop, writes).updateShopBilling(adminForm({ op: "exempt", shopId: "s", plan: "PRO", note: "", version: billingVersion(shop) }));
  assert.equal(writes.length, 0);
});
