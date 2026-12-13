import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const { PLANS, PLAN_IDS, monthlyPrice, clampBarbers, barberOptions, quote, planPrice, billingStatus, convertRemaining, barberLimitError, checkoutBarberError } =
  projectRequire(import.meta.url)("@/lib/billing");

const now = new Date("2026-12-12T15:00:00Z");
const day = 24 * 60 * 60 * 1000;

test("hay cuatro planes con su rango de profesionales", () => {
  assert.deepEqual([...PLAN_IDS], ["INDIVIDUAL", "BASICO", "EQUIPO", "PRO"]);
  assert.deepEqual([...barberOptions("INDIVIDUAL")], [1]);
  assert.deepEqual([...barberOptions("BASICO")], [2, 3, 4, 5, 6]);
  assert.equal(barberOptions("EQUIPO").at(-1), 15);
  assert.equal(barberOptions("PRO").at(0), 2);
  assert.equal(barberOptions("PRO").at(-1), 20);
});

test("el precio mensual suma cada profesional por encima de los incluidos", () => {
  assert.equal(monthlyPrice("INDIVIDUAL", 1), PLANS.INDIVIDUAL.priceCop);
  assert.equal(monthlyPrice("EQUIPO", 2), PLANS.EQUIPO.priceCop);
  assert.equal(monthlyPrice("EQUIPO", 8), PLANS.EQUIPO.priceCop + 6 * PLANS.EQUIPO.extraBarberCop);
  for (const id of PLAN_IDS) {
    const options = barberOptions(id);
    for (let i = 1; i < options.length; i++) assert.ok(monthlyPrice(id, options[i]) > monthlyPrice(id, options[i - 1]), `${id} sube con más profesionales`);
  }
});

test("la cantidad fuera de rango se ajusta al rango del plan", () => {
  assert.equal(clampBarbers("BASICO", 50), 6);
  assert.equal(clampBarbers("BASICO", 0), 2);
  assert.equal(clampBarbers("INDIVIDUAL", 4), 1);
  assert.equal(clampBarbers("PRO", Number.NaN), 2);
  assert.equal(monthlyPrice("BASICO", 99), monthlyPrice("BASICO", 6));
});

test("el total y el precio de la web usan la cantidad de profesionales", () => {
  const q = quote("EQUIPO", 3, 10, 8);
  assert.equal(q.subtotal, monthlyPrice("EQUIPO", 8) * 3);
  assert.equal(q.total, q.subtotal - q.volumeDiscount - q.codeDiscount);
  assert.equal(quote("EQUIPO", 1).subtotal, monthlyPrice("EQUIPO", 2));
  assert.equal(planPrice("PRO", 12, 10).total, quote("PRO", 12, 0, 10).total);
  assert.equal(planPrice("PRO", 1, 10).regularPerMonth, monthlyPrice("PRO", 10));
});

test("el límite de profesionales es la cantidad pagada", () => {
  const paid = { trialEndsAt: null, paidUntil: new Date(now.getTime() + 10 * day), billingExemptAt: null };
  assert.equal(billingStatus({ ...paid, plan: "EQUIPO", barberSeats: 8 }, now).maxBarbers, 8);
  assert.equal(billingStatus({ ...paid, plan: "INDIVIDUAL", barberSeats: null }, now).maxBarbers, 1);
  // Sin cantidad guardada (cortesía o pagos anteriores) se usa el máximo del plan.
  assert.equal(billingStatus({ ...paid, plan: "BASICO" }, now).maxBarbers, 6);
  const status = billingStatus({ ...paid, plan: "EQUIPO", barberSeats: 3 }, now);
  assert.equal(barberLimitError(status, "EQUIPO", 2), null);
  assert.match(barberLimitError(status, "EQUIPO", 3), /3 profesionales/);
});

test("al cambiar de plan o de cantidad, los días pagados se convierten por valor", () => {
  const shop = { plan: "EQUIPO", barberSeats: 2, paidUntil: new Date(now.getTime() + 30 * day) };
  const same = convertRemaining(shop, "EQUIPO", now, 2);
  assert.equal(same.convertedMs, same.remainingMs);
  const bigger = convertRemaining(shop, "EQUIPO", now, 8);
  const factor = monthlyPrice("EQUIPO", 2) / monthlyPrice("EQUIPO", 8);
  assert.equal(bigger.convertedMs, Math.round(bigger.remainingMs * factor));
});

test("no se puede pagar por menos profesionales de los que hay activos", () => {
  assert.equal(checkoutBarberError("EQUIPO", 8, 8), null);
  assert.equal(checkoutBarberError("EQUIPO", 9, 3), null);
  assert.equal(checkoutBarberError("INDIVIDUAL", 1, 0), null);
  assert.match(checkoutBarberError("EQUIPO", 4, 6), /6 profesionales activos/);
  // Si el plan no alcanza para los activos, se pide un plan mayor.
  assert.match(checkoutBarberError("INDIVIDUAL", 1, 2), /hasta 1 profesional/);
  assert.match(checkoutBarberError("BASICO", 6, 9), /plan mayor/);
});
