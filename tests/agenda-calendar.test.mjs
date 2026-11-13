import { projectRequire } from "./_project-require.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const require = projectRequire(import.meta.url);
function load(file, db) {
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(source, { exports, Date, URLSearchParams, require: id => {
    if (id === "@/lib/time") return load("src/lib/time.ts");
    if (id === "./calendar") return load("src/app/panel/agenda/calendar.ts");
    if (id === "@/lib/db") return { db };
    return require(id);
  } });
  return exports;
}
const calendar = () => load("src/app/panel/agenda/calendar.ts");
const tz = "America/Bogota";

test("La vista acepta solo valores conocidos y vuelve a Día", () => {
  const { parseView } = calendar();
  for (const view of ["dia", "semana", "mes", "ano"]) assert.equal(parseView(view), view);
  for (const view of [undefined, null, "", "año", "DIA", "otra", ["mes"]]) assert.equal(parseView(view), "dia");
});

test("Las semanas comienzan el lunes incluso entre meses y años", () => {
  const { weekStart } = calendar();
  for (const [day, expected] of [["2026-11-09", "2026-11-09"], ["2026-11-15", "2026-11-09"],
    ["2026-11-01", "2026-10-26"], ["2027-01-01", "2026-12-28"], ["2027-01-03", "2026-12-28"]]) {
    assert.equal(weekStart(day, tz), expected);
  }
});

test("El mes cubre 35 o 42 días consecutivos de lunes a domingo", () => {
  const { monthGrid } = calendar();
  for (const [day, size, first, last] of [["2026-04-18", 35, "2026-03-30", "2026-05-03"],
    ["2026-11-13", 42, "2026-10-26", "2026-12-06"], ["2021-02-12", 35, "2021-02-01", "2021-03-07"],
    ["2024-02-29", 35, "2024-01-29", "2024-03-03"]]) {
    const days = monthGrid(day, tz);
    assert.equal(days.length, size);
    assert.equal(days[0], first);
    assert.equal(days.at(-1), last);
    assert.equal(new Set(days).size, size);
  }
});

test("El año devuelve los doce meses del año del ancla", () => {
  const months = calendar().yearMonths("2024-12-31");
  assert.equal(months.length, 12);
  assert.equal(months[0], "2024-01-01");
  assert.equal(months[1], "2024-02-01");
  assert.equal(months[11], "2024-12-01");
});

test("Los conteos usan el día de Bogotá y excluyen cancelaciones", () => {
  const counts = calendar().countByDay([
    { startsAt: new Date("2026-11-14T04:59:00Z"), status: "BOOKED" },
    { startsAt: new Date("2026-11-13T15:00:00Z"), status: "COMPLETED" },
    { startsAt: new Date("2026-11-14T05:00:00Z"), status: "NO_SHOW" },
    { startsAt: new Date("2026-11-14T16:00:00Z"), status: "CANCELLED" },
  ], tz);
  assert.equal(counts["2026-11-13"], 2);
  assert.equal(counts["2026-11-14"], 1);
  assert.equal(Object.keys(calendar().countByDay([], tz)).length, 0);
});

test("Las flechas conservan el ancla y ajustan fines de mes y años bisiestos", () => {
  const { moveAnchor } = calendar();
  for (const [day, view, step, expected] of [["2026-12-31", "dia", 1, "2027-01-01"],
    ["2027-01-02", "semana", -1, "2026-12-26"], ["2026-01-31", "mes", 1, "2026-02-28"],
    ["2024-02-29", "ano", 1, "2025-02-28"], ["2026-01-31", "mes", -1, "2025-12-31"]]) {
    assert.equal(moveAnchor(day, view, step, tz), expected);
  }
});

test("Los rangos UTC son exclusivos al final y corresponden a medianoche en Bogotá", () => {
  const { calendarRange } = calendar();
  for (const [view, start, end] of [["dia", "2026-11-13T05:00:00.000Z", "2026-11-14T05:00:00.000Z"],
    ["semana", "2026-11-09T05:00:00.000Z", "2026-11-16T05:00:00.000Z"],
    ["mes", "2026-10-26T05:00:00.000Z", "2026-12-07T05:00:00.000Z"],
    ["ano", "2026-01-01T05:00:00.000Z", "2027-01-01T05:00:00.000Z"]]) {
    const range = calendarRange("2026-11-13", view, tz);
    assert.equal(range.start.toISOString(), start);
    assert.equal(range.end.toISOString(), end);
  }
});

test("Los enlaces conservan y codifican el filtro de profesional", () => {
  const href = calendar().agendaHref("2026-11-13", "mes", "a&b");
  const url = new URL(href, "https://example.test");
  assert.equal(url.searchParams.get("dia"), "2026-11-13");
  assert.equal(url.searchParams.get("vista"), "mes");
  assert.equal(url.searchParams.get("barbero"), "a&b");
});

test("La semana posiciona por minutos locales y separa citas que cruzan medianoche", () => {
  const { daySlots, hourRange } = calendar();
  const appointments = [
    { startsAt: new Date("2026-11-14T04:30:00Z"), endsAt: new Date("2026-11-14T05:30:00Z") },
    { startsAt: new Date("2026-11-14T12:15:00Z"), endsAt: new Date("2026-11-14T13:45:00Z") },
  ];
  const friday = daySlots(appointments, "2026-11-13", tz);
  assert.equal(friday.length, 1);
  assert.equal(friday[0].start, 1410);
  assert.equal(friday[0].end, 1440);
  const saturday = daySlots(appointments, "2026-11-14", tz);
  assert.equal(saturday[0].start, 0);
  assert.equal(saturday[0].end, 30);
  assert.equal(saturday[1].start, 435);
  assert.equal(saturday[1].end, 525);
  assert.equal(daySlots(appointments, "2026-11-15", tz).length, 0);
  assert.equal(hourRange([]).start, 480);
  assert.equal(hourRange([]).end, 1200);
  assert.equal(hourRange([saturday[1]]).start, 420);
  assert.equal(hourRange([saturday[1]]).end, 540);
});

test("Cada vista consulta una vez y conserva el ámbito y la selección mínima", async () => {
  for (const view of ["dia", "semana", "mes", "ano"]) {
    const queries = [];
    const db = { appointment: { findMany: async query => { queries.push(query); return []; } } };
    const { getAgendaData } = load("src/app/panel/agenda/data.ts", db);
    const result = await getAgendaData("tienda", "profesional", "2026-11-13", view, tz);
    assert.equal(result.view, view);
    assert.equal(queries.length, 1);
    const query = queries[0];
    assert.equal(query.where.shopId, "tienda");
    assert.equal(query.where.barberId, "profesional");
    assert.ok(query.where.startsAt.gte < query.where.startsAt.lt);
    assert.equal(query.where.startsAt.lte, undefined);
    if (view === "mes" || view === "ano") {
      assert.deepEqual(Object.keys(query.select).sort(), ["startsAt", "status"]);
      assert.equal(query.include, undefined);
    } else if (view === "semana") {
      assert.deepEqual(Object.keys(query.select).sort(), ["barber", "barberId", "customer", "endsAt", "service", "startsAt", "status"]);
      for (const relation of ["customer", "service", "barber"]) assert.deepEqual(Object.keys(query.select[relation].select), ["name"]);
    } else {
      assert.equal(query.include.customer, true);
      assert.equal(query.include.service, true);
      assert.equal(query.include.barber, true);
    }
  }
});

test("Una cancelada y su reemplazo no se tapan, incluso con el mismo profesional", () => {
  const { layoutSlots } = calendar();
  const input = [
    { start: 540, end: 600, barberId: "a", status: "CANCELLED" },
    { start: 540, end: 570, barberId: "a", status: "BOOKED" },
    { start: 550, end: 580, barberId: "b", status: "BOOKED" },
    { start: 600, end: 660, barberId: "a", status: "BOOKED" },
  ];
  const { slots, columns } = layoutSlots(input);
  assert.equal(columns, 3);
  assert.equal(slots[0].column, 0);
  assert.equal(slots[1].column, 1);
  assert.equal(slots[2].column, 2);
  assert.equal(slots[3].column, 0);
  assert.equal(input[0].column, undefined);
  assert.equal(layoutSlots([]).columns, 1);
});
