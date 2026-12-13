import { projectRequire } from "./_project-require.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { createHash } from "node:crypto";

const require = projectRequire(import.meta.url);
const { quote, discountCodeError } = require("@/lib/billing");

function load(file, mocks = {}) {
  const output = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  vm.runInNewContext(output, { exports, Date, Buffer, process, console: { error() {} }, require: (id) => (id === "server-only" ? {} : mocks[id] ?? require(id)) });
  return exports;
}
const signature = load("src/lib/wompi-signature.ts");
const sha = (text) => createHash("sha256").update(text).digest("hex");

test("El total aplica el descuento por meses y luego el del código, en pesos enteros", () => {
  assert.deepEqual({ ...quote("INDIVIDUAL", 1) }, { subtotal: 29900, volumePercent: 0, volumeDiscount: 0, codePercent: 0, codeDiscount: 0, total: 29900 });
  const year = quote("EQUIPO", 12, 20);
  assert.equal(year.subtotal, 718800);
  assert.equal(year.volumeDiscount, 107820); // 15 %
  assert.equal(year.codeDiscount, 122196); // 20 % de 610.980
  assert.equal(year.total, 488784);
  assert.equal(quote("PRO", 3, 100).total, 0);
  assert.equal(quote("PRO", 1, 250).codePercent, 100);
});

test("Un código no sirve si está desactivado, vencido o agotado", () => {
  const now = new Date("2026-11-12T12:00:00Z");
  const ok = { active: true, expiresAt: null, maxUses: null, uses: 0 };
  assert.equal(discountCodeError(ok, now), null);
  assert.match(discountCodeError(null, now), /no existe/);
  assert.match(discountCodeError({ ...ok, active: false }, now), /no existe/);
  assert.match(discountCodeError({ ...ok, expiresAt: new Date("2026-11-12T11:00:00Z") }, now), /venció/);
  assert.match(discountCodeError({ ...ok, maxUses: 3, uses: 3 }, now), /límite/);
  assert.equal(discountCodeError({ ...ok, maxUses: 3, uses: 2 }, now), null);
});

test("La firma de integridad sigue la fórmula de Wompi", () => {
  assert.equal(signature.integritySignature("ref1", 2990000, "COP", "secreto"), sha("ref12990000COPsecreto"));
});

function event(secret, overrides = {}) {
  const data = { transaction: { id: "tx1", status: "APPROVED", amount_in_cents: 2990000, reference: "ref1", currency: "COP" } };
  const properties = ["transaction.id", "transaction.status", "transaction.amount_in_cents"];
  const timestamp = 1731400000;
  const checksum = sha(`tx1APPROVED2990000${timestamp}${secret}`);
  return { event: "transaction.updated", data, signature: { properties, checksum }, timestamp, ...overrides };
}

test("Solo se aceptan eventos firmados con el secreto de eventos", () => {
  const valid = event("secreto");
  assert.equal(signature.isValidEvent(valid, "secreto"), true);
  assert.equal(signature.isValidEvent(valid, "secreto", valid.signature.checksum.toUpperCase()), true);
  assert.equal(signature.isValidEvent(valid, "otro"), false);
  assert.equal(signature.isValidEvent(valid, ""), false);
  assert.equal(signature.isValidEvent(valid, "secreto", "cabecera-distinta"), false);
  // Cambiar el estado o el monto invalida la firma.
  const tampered = structuredClone(valid);
  tampered.data.transaction.amount_in_cents = 100;
  assert.equal(signature.isValidEvent(tampered, "secreto"), false);
  assert.equal(signature.isValidEvent({ ...valid, signature: undefined }, "secreto"), false);
});

function payments(state) {
  const db = {
    payment: {
      findUnique: async ({ where }) => (where.reference === state.payment.reference ? { ...state.payment } : null),
      update: async ({ data }) => Object.assign(state.payment, data),
      updateMany: async ({ where, data }) => {
        const blocked = (where.status?.not && state.payment.status === where.status.not) || (typeof where.status === "string" && state.payment.status !== where.status);
        if (blocked) return { count: 0 };
        Object.assign(state.payment, data);
        return { count: 1 };
      },
    },
    shop: {
      findUniqueOrThrow: async () => ({ paidUntil: state.shop.paidUntil, plan: state.shop.plan }),
      update: async ({ data }) => { state.shopUpdates++; Object.assign(state.shop, data); },
    },
    discountCode: { update: async () => { state.codeUses++; } },
    $queryRaw: async () => [],
  };
  // Las transacciones se ejecutan una tras otra, como en Postgres con bloqueo.
  let tail = Promise.resolve();
  db.$transaction = (fn) => { const run = tail.then(() => fn(db)); tail = run.catch(() => {}); return run; };
  return load("src/lib/payments.ts", { "@/lib/db": { db } });
}

const fresh = () => ({
  payment: { id: "p1", reference: "ref1", shopId: "s1", plan: "EQUIPO", months: 3, amountCents: 17072100, status: "PENDING", discountCodeId: "c1" },
  shop: { paidUntil: null, plan: "BASICO" },
  shopUpdates: 0,
  codeUses: 0,
});
const approved = { id: "tx1", status: "APPROVED", reference: "ref1", amountInCents: 17072100, currency: "COP" };

test("Un pago aprobado activa el plan una sola vez aunque llegue dos veces", async () => {
  const state = fresh();
  const api = payments(state);
  const results = await Promise.all([api.applyTransaction(approved), api.applyTransaction(approved)]);
  assert.deepEqual(results.sort(), ["ALREADY", "APPLIED"]);
  assert.equal(state.shopUpdates, 1);
  assert.equal(state.codeUses, 1);
  assert.equal(state.shop.plan, "EQUIPO");
  assert.ok(state.shop.paidUntil > new Date(Date.now() + 80 * 86400000));
});

test("Si el monto no coincide no se activa nada", async () => {
  const state = fresh();
  assert.equal(await payments(state).applyTransaction({ ...approved, amountInCents: 100 }), "MISMATCH");
  assert.equal(state.payment.status, "ERROR");
  assert.equal(state.shopUpdates, 0);
});

test("Un pago rechazado queda marcado y no activa el plan", async () => {
  const state = fresh();
  assert.equal(await payments(state).applyTransaction({ ...approved, status: "DECLINED" }), "REJECTED");
  assert.equal(state.payment.status, "DECLINED");
  assert.equal(state.shopUpdates, 0);
  assert.equal(await payments(state).applyTransaction({ ...approved, reference: "otra" }), "NOT_FOUND");
});

test("Cambiar de plan con tiempo pagado convierte los días por valor", () => {
  const { renewPaidUntil, convertRemaining } = require("@/lib/billing");
  const now = new Date("2026-11-12T12:00:00Z");
  const day = 86400000;
  const basic = { plan: "INDIVIDUAL", paidUntil: new Date(now.getTime() + 300 * day) };
  // 300 días de Individual (29.900) valen ~99,8 días de Pro con 2 profesionales (89.900).
  const { convertedMs } = convertRemaining(basic, "PRO", now);
  assert.ok(Math.abs(convertedMs / day - 300 * 29900 / 89900) < 0.01);
  const proUntil = renewPaidUntil(basic, "PRO", 1, now);
  const proDays = (proUntil.getTime() - now.getTime()) / day;
  // ~99,8 días convertidos + 1 mes (28 a 31 días según el mes).
  assert.ok(proDays > 127 && proDays < 131, `días de Pro: ${proDays}`);
  // Mismo plan: se suma tal cual.
  const same = renewPaidUntil(basic, "INDIVIDUAL", 1, now);
  assert.ok((same.getTime() - now.getTime()) / day >= 330);
  // Sin tiempo vigente: desde hoy.
  assert.equal(renewPaidUntil({ plan: "PRO", paidUntil: null }, "INDIVIDUAL", 1, now).toISOString(), "2026-12-12T12:00:00.000Z");
});
