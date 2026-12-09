import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { summarizeDay, weekDelta, timelineRange, timelineSpan, barberTone, minuteOfDay } = require("@/lib/day-summary");

const dayStart = new Date("2026-12-09T05:00:00Z"); // medianoche en Bogotá
const at = (min) => new Date(dayStart.getTime() + min * 60_000);
const appt = (start, end, status, priceCents, barberId = "b1") => ({ startsAt: at(start), endsAt: at(end), status, priceCents, barberId });

test("Resume las citas del día sin contar las canceladas", () => {
  const list = [
    appt(540, 600, "COMPLETED", 30000),
    appt(600, 630, "BOOKED", 20000),
    appt(660, 720, "NO_SHOW", 25000),
    appt(720, 780, "CANCELLED", 40000),
  ];
  const s = summarizeDay(list, [{ barberId: "b1", startMin: 540, endMin: 1020 }], at(590));
  assert.equal(s.count, 3);
  assert.equal(s.expected, 50000);
  assert.equal(s.collected, 30000);
  assert.equal(s.completed, 1);
  assert.equal(s.noShow, 1);
  assert.equal(s.cancelled, 1);
  assert.equal(s.next.startsAt.getTime(), at(600).getTime());
  // 90 min ocupados de 480 de trabajo.
  assert.equal(s.occupancy, 19);
});

test("Sin horario la ocupación es null y sin citas por venir no hay próxima", () => {
  const s = summarizeDay([appt(540, 600, "BOOKED", 1000)], [], at(700));
  assert.equal(s.occupancy, null);
  assert.equal(s.next, null);
});

test("La ocupación no pasa de 100", () => {
  const s = summarizeDay([appt(540, 700, "BOOKED", 0)], [{ barberId: "b1", startMin: 540, endMin: 600 }], at(0));
  assert.equal(s.occupancy, 100);
});

test("Compara con la semana pasada en texto corto", () => {
  assert.equal(weekDelta(5, 3), "+2 vs. la semana pasada");
  assert.equal(weekDelta(1, 4), "−3 vs. la semana pasada");
  assert.equal(weekDelta(2, 2), "igual que la semana pasada");
});

test("La línea del tiempo cubre horarios y citas en horas completas", () => {
  assert.deepEqual({ ...timelineRange([], []) }, { startMin: 480, endMin: 1200 });
  assert.deepEqual({ ...timelineRange([{ start: 545, end: 1265 }], [{ barberId: "b1", startMin: 600, endMin: 1080 }]) }, { startMin: 540, endMin: 1320 });
  assert.deepEqual({ ...timelineRange([{ start: 600, end: 600 }], []) }, { startMin: 600, endMin: 660 });
});

test("Los tramos se recortan a los bordes", () => {
  const range = { startMin: 480, endMin: 1200 };
  assert.deepEqual({ ...timelineSpan(480, 540, range) }, { left: 0, width: 60 / 720 * 100 });
  assert.deepEqual({ ...timelineSpan(400, 500, range) }, { left: 0, width: 20 / 720 * 100 });
  assert.deepEqual({ ...timelineSpan(1300, 1400, range) }, { left: 100, width: 0 });
});

test("Cada profesional tiene su color fijo y minutos desde medianoche", () => {
  assert.equal(barberTone(0), "sky");
  assert.equal(barberTone(6), "sky");
  assert.equal(barberTone(1), "violet");
  assert.equal(minuteOfDay(at(615), dayStart), 615);
});
