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
    const s = billingStatus({ plan: "EQUIPO", ...shop }, now);
    assert.equal(s.state, "EXPIRED");
    assert.equal(s.canAcceptBookings, false);
    assert.equal(s.maxBarbers, 5);
  }
});

test("El pago manda sobre la prueba y usa el límite del plan", () => {
  const s = billingStatus({ plan: "BASICO", trialEndsAt: at(10), paidUntil: at(20) }, now);
  assert.equal(s.state, "ACTIVE");
  assert.equal(s.maxBarbers, 1);
  assert.equal(billingStatus({ plan: "PRO", trialEndsAt: null, paidUntil: at(1) }, now).maxBarbers, null);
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
  const basic = billingStatus({ plan: "BASICO", trialEndsAt: null, paidUntil: at(5) }, now);
  assert.equal(barberLimitError(basic, "BASICO", 0), null);
  assert.match(barberLimitError(basic, "BASICO", 1), /Básico permite 1 profesional activo\./);
  const trial = billingStatus({ plan: "BASICO", trialEndsAt: at(5), paidUntil: null }, now);
  assert.equal(barberLimitError(trial, "BASICO", 40), null);
});

test("La prueba dura 14 días y los planes van de menor a mayor", () => {
  assert.equal(TRIAL_DAYS, 14);
  assert.equal(trialEnd(now).getTime() - now.getTime(), 14 * day);
  assert.ok(PLANS.BASICO.priceCop < PLANS.EQUIPO.priceCop && PLANS.EQUIPO.priceCop < PLANS.PRO.priceCop);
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
  const db = { shop: {
    findUnique: async () => ({ ...shop }),
    // Simula la condición: solo escribe si el estado sigue igual al leído.
    updateMany: async ({ where, data }) => {
      const same = where.plan === shop.plan && +(where.paidUntil ?? 0) === +(shop.paidUntil ?? 0) && +(where.trialEndsAt ?? 0) === +(shop.trialEndsAt ?? 0);
      if (!same) return { count: 0 };
      Object.assign(shop, data); writes.push(data); return { count: 1 };
    },
  } };
  const mocks = { "@/lib/auth": { requireAdmin: async () => ({ id: "admin" }) }, "@/lib/db": { db }, "next/cache": { revalidatePath() {} } };
  vm.runInNewContext(output, { exports, Date, require: (id) => mocks[id] ?? require(id) });
  return exports;
}
const adminForm = (values) => { const f = new FormData(); for (const [k, v] of Object.entries(values)) f.set(k, v); return f; };

test("Un doble clic en Registrar pago suma un solo mes y el demo no se toca", async () => {
  const { billingVersion } = require("@/lib/billing");
  const shop = { plan: "BASICO", paidUntil: null, trialEndsAt: at(2), isDemo: false };
  const writes = [];
  const api = adminActions(shop, writes);
  const values = { op: "activate", shopId: "s", plan: "EQUIPO", months: "1", version: billingVersion(shop) };
  await api.updateShopBilling(adminForm(values));
  await api.updateShopBilling(adminForm(values));
  assert.equal(writes.length, 1);
  assert.equal(shop.plan, "EQUIPO");

  const demo = { plan: "BASICO", paidUntil: null, trialEndsAt: null, isDemo: true };
  const demoWrites = [];
  await adminActions(demo, demoWrites).updateShopBilling(adminForm({ op: "pause", shopId: "d", version: billingVersion(demo) }));
  assert.equal(demoWrites.length, 0);
});
