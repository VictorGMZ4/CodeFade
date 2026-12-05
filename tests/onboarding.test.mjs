import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const { onboarding } = projectRequire(import.meta.url)("@/lib/onboarding");
const fresh = {
  logoUrl: null, hoursReviewedAt: null, linkSharedAt: null, guideDismissedAt: null,
  serviceCount: 0, barberCount: 1, hasOnlineBooking: false, hoursHref: "/panel/equipo/uno",
  features: { plan: "BASICO", status: { state: "ACTIVE" } },
};

test("Un negocio nuevo tiene cuatro pendientes en orden y abre el horario indicado", () => {
  const guide = onboarding(fresh);
  assert.deepEqual(Array.from(guide.steps, s => s.id), ["services", "hours", "logo", "share"]);
  assert.equal(guide.steps[1].href, fresh.hoursHref);
  assert.equal(guide.steps.every(s => !s.done), true);
  assert.equal(guide.completed, 0);
  assert.equal(guide.total, 4);
  assert.equal(guide.visible, true);
});

test("Equipo y prueba muestran el equipo opcional sin sumarlo al avance", () => {
  for (const features of [{ plan: "EQUIPO", status: { state: "ACTIVE" } }, { plan: "BASICO", status: { state: "TRIAL" } }]) {
    for (const barberCount of [1, 2]) {
      const guide = onboarding({ ...fresh, features, barberCount, serviceCount: 1, logoUrl: "/logo" });
      assert.equal(guide.steps.at(-1).id, "team");
      assert.equal(guide.steps.at(-1).done, barberCount > 1);
      assert.equal(guide.completed, 2);
      assert.equal(guide.total, 4);
    }
  }
});

test("Copiar o recibir una reserva en línea termina la guía aunque falte equipo", () => {
  const ready = { ...fresh, features: { plan: "PRO", status: { state: "ACTIVE" } }, serviceCount: 2, hoursReviewedAt: new Date(), logoUrl: "/logo" };
  assert.equal(onboarding(ready).visible, true);
  for (const event of [{ linkSharedAt: new Date() }, { hasOnlineBooking: true }]) {
    const guide = onboarding({ ...ready, ...event });
    assert.equal(guide.completed, 4);
    assert.equal(guide.visible, false);
  }
  assert.equal(onboarding({ ...fresh, guideDismissedAt: new Date() }).visible, false);
});
