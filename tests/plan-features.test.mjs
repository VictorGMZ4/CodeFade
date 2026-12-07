import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { hasFeature, featureError, minPlanFor, PLAN_FEATURE_IDS } = require("@/lib/plan-features");
const { billingStatus } = require("@/lib/billing");

const now = new Date("2026-12-03T15:00:00Z");
const day = 24 * 60 * 60 * 1000;
const active = (plan) => ({ plan, status: billingStatus({ plan, trialEndsAt: null, paidUntil: new Date(now.getTime() + 10 * day) }, now) });
const expired = (plan) => ({ plan, status: billingStatus({ plan, trialEndsAt: null, paidUntil: new Date(now.getTime() - day) }, now) });
const trial = (plan) => ({ plan, status: billingStatus({ plan, trialEndsAt: new Date(now.getTime() + 5 * day), paidUntil: null }, now) });

test("Básico pagado no incluye notas, galería, acceso del equipo, aviso por WhatsApp ni métricas", () => {
  const shop = active("BASICO");
  for (const f of ["customerNotes", "gallery", "staffAccess", "staffWhatsApp", "metrics", "metricsFull"]) {
    assert.equal(hasFeature(shop, f), false, f);
  }
});

test("Equipo incluye todo menos las métricas completas", () => {
  const shop = active("EQUIPO");
  for (const f of ["customerNotes", "gallery", "staffAccess", "staffWhatsApp", "metrics"]) assert.equal(hasFeature(shop, f), true, f);
  assert.equal(hasFeature(shop, "metricsFull"), false);
});

test("Pro incluye todas las funciones", () => {
  const shop = active("PRO");
  for (const f of PLAN_FEATURE_IDS) assert.equal(hasFeature(shop, f), true, f);
});

test("Durante la prueba y en el negocio de ejemplo todo está incluido", () => {
  for (const f of PLAN_FEATURE_IDS) assert.equal(hasFeature(trial("BASICO"), f), true, f);
  const demo = { plan: "BASICO", status: billingStatus({ plan: "BASICO", trialEndsAt: null, paidUntil: null, isDemo: true }, now) };
  for (const f of PLAN_FEATURE_IDS) assert.equal(hasFeature(demo, f), true, f);
});

test("Vencido sin pago usa las funciones de su plan", () => {
  assert.equal(hasFeature(expired("BASICO"), "gallery"), false);
  assert.equal(hasFeature(expired("EQUIPO"), "gallery"), true);
});

test("Solo Equipo y Pro incluyen el recordatorio para volver en los planes pagados", () => {
  for (const plan of ["BASICO", "EQUIPO", "PRO"]) {
    assert.equal(hasFeature(active(plan), "returnReminders"), plan !== "BASICO");
  }
});

test("minPlanFor da el plan más barato que incluye la función", () => {
  assert.equal(minPlanFor("customerNotes"), "EQUIPO");
  assert.equal(minPlanFor("metricsFull"), "PRO");
});

test("featureError explica qué plan hace falta y es null si está incluido", () => {
  assert.match(featureError(active("BASICO"), "gallery"), /Equipo/);
  assert.match(featureError(active("EQUIPO"), "metricsFull"), /Pro/);
  assert.equal(featureError(active("PRO"), "metricsFull"), null);
});

test("featureError concuerda en número con cada función", () => {
  assert.equal(featureError(active("BASICO"), "gallery"), "La galería de trabajos está en el plan Equipo o superior. Cambie de plan en «Mi plan».");
  assert.equal(featureError(active("BASICO"), "customerNotes"), "Las notas de clientes están en el plan Equipo o superior. Cambie de plan en «Mi plan».");
});
