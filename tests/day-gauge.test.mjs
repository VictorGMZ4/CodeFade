import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const { dayWindow, sunProgress, occupancyPhrase, arcPoint } = projectRequire(import.meta.url)("@/lib/day-gauge");

test("la jornada va de la primera apertura al último cierre del equipo", () => {
  assert.deepEqual({ ...dayWindow([{ startMin: 600, endMin: 780 }, { startMin: 540, endMin: 720 }, { startMin: 840, endMin: 1140 }]) }, { openMin: 540, closeMin: 1140 });
  assert.equal(dayWindow([]), null);
});

test("el sol avanza con la hora y se queda en los extremos fuera del horario", () => {
  const window = { openMin: 540, closeMin: 1140 };
  assert.equal(sunProgress(540, window), 0);
  assert.equal(sunProgress(840, window), 0.5);
  assert.equal(sunProgress(300, window), 0);
  assert.equal(sunProgress(1300, window), 1);
  assert.equal(sunProgress(840, null), null);
});

test("la frase del centro describe la ocupación", () => {
  assert.equal(occupancyPhrase(null), "Sin horario cargado");
  assert.match(occupancyPhrase(0), /tranquilo/i);
  assert.match(occupancyPhrase(45), /45 %/);
  assert.match(occupancyPhrase(85), /lleno/i);
});

test("los puntos del arco van de izquierda a derecha por arriba", () => {
  const box = { cx: 100, cy: 100, r: 80 };
  const start = arcPoint(0, box), middle = arcPoint(0.5, box), end = arcPoint(1, box);
  assert.ok(Math.abs(start.x - 20) < 1e-9 && Math.abs(start.y - 100) < 1e-9);
  assert.ok(Math.abs(middle.x - 100) < 1e-9 && Math.abs(middle.y - 20) < 1e-9);
  assert.ok(Math.abs(end.x - 180) < 1e-9);
});
