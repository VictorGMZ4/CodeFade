import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { planPrice, quote, PLANS, MONTH_OPTIONS } = require("@/lib/billing");

test("planPrice con 1 mes muestra el precio normal sin descuento", () => {
  // Copia simple: el módulo se carga en otro contexto y su Object no es el de la prueba.
  const price = { ...planPrice("EQUIPO", 1) };
  assert.deepEqual(price, { perMonth: PLANS.EQUIPO.priceCop, regularPerMonth: PLANS.EQUIPO.priceCop, total: PLANS.EQUIPO.priceCop, percent: 0, saving: 0 });
});

test("planPrice usa el mismo total que el cobro (quote) para cada plan y meses", () => {
  for (const plan of Object.keys(PLANS)) {
    for (const months of MONTH_OPTIONS) {
      const price = planPrice(plan, months);
      const q = quote(plan, months);
      assert.equal(price.total, q.total, `${plan} ${months}`);
      assert.equal(price.percent, q.volumePercent);
      assert.equal(price.saving, q.volumeDiscount);
    }
  }
});

test("planPrice reparte el total por mes sin pasarse del total", () => {
  const price = planPrice("BASICO", 12);
  assert.equal(price.percent, 15);
  assert.ok(price.perMonth < PLANS.BASICO.priceCop);
  assert.ok(price.perMonth * 12 <= price.total + 12);
  assert.equal(price.perMonth, Math.round(price.total / 12));
});
