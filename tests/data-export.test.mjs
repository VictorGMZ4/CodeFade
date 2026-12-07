import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";
import { projectRequire } from "./_project-require.mjs";

function load(file, mocks = {}) {
  const exports = {};
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const require = projectRequire(import.meta.url);
  vm.runInNewContext(outputText, { exports, Response, Uint8Array, Date, require: id =>
    mocks[id] ?? (id === "@/lib/business-types" ? load("src/lib/business-types.ts") : require(id)) });
  return exports;
}
const { toCsv, buildExportFiles } = load("src/lib/data-export.ts");

test("CSV para Excel conserva campos vacíos, comillas, saltos y BOM", () => {
  assert.equal(toCsv(["a", "b"], [['x;"y"', "dos\nlíneas"], [null, undefined]]),
    '\uFEFFa;b\r\n"x;""y""";"dos\nlíneas"\r\n;');
});

test("Neutraliza prefijos de fórmula solo en texto", () => {
  assert.equal(toCsv(["dato"], ["=1", "+57", "-5", "@a", "\tx", "\rx", -5].map(x => [x])),
    "\uFEFFdato\r\n'=1\r\n'+57\r\n'-5\r\n'@a\r\n'\tx\r\n\"'\rx\"\r\n-5");
});

test("Exporta seis archivos, fechas locales, estados en español y precios en unidades", () => {
  const createdAt = new Date("2026-12-07T04:15:00Z");
  const shop = { name: "Local", slug: "local", businessType: "SPA", timezone: "America/Bogota", currency: "COP", plan: "PRO", createdAt };
  const customer = { name: "Ana", phone: "+57123", createdAt };
  const barber = { name: "Juan", active: false };
  const service = { name: "Corte", durationMin: 30, priceCents: 12345, active: true };
  const appointments = ["BOOKED", "COMPLETED", "CANCELLED", "NO_SHOW"].map((status, index) => ({
    startsAt: createdAt, endsAt: new Date(+createdAt + 1800000), status, source: index ? "MANUAL" : "ONLINE",
    customer, barber, service, priceCents: 9900, rescheduleCount: 2,
  }));
  const files = buildExportFiles({ shop, customers: [customer], appointments, barbers: [barber], services: [service],
    payments: [{ createdAt, plan: "PRO", months: 2, amountCents: 150050, status: "APPROVED" }] }, shop.timezone);
  assert.deepEqual(Object.keys(files).sort(), ["citas.csv", "clientes.csv", "equipo.csv", "negocio.csv", "pagos.csv", "servicios.csv"]);
  assert.match(files["citas.csv"], /2026-12-06;23:15;23:45;Reservada;En línea;Ana;'\+57123;Corte;Juan;99;;2/);
  for (const status of ["Atendida", "Cancelada", "No asistió"]) assert.ok(files["citas.csv"].includes(status + ";Manual"));
  assert.match(files["servicios.csv"], /Corte;30;123\.45;Sí/);
  assert.match(files["equipo.csv"], /Juan;;No/);
  assert.match(files["pagos.csv"], /2026-12-06;Pro;2;1500\.5;Aprobado/);
});

test("La descarga limita por negocio y empaqueta solo sus datos", async () => {
  const shop = { id: "s", name: "Local", slug: "local", timezone: "America/Bogota", businessType: "SPA", plan: "PRO", createdAt: new Date() };
  let limited = true;
  const calls = [];
  const models = ["customer", "appointment", "service", "barber", "payment"];
  const db = Object.fromEntries(models.map(model => [model, { findMany({ where, select }) {
    calls.push(model);
    assert.equal(where.shopId, shop.id);
    assert.ok(select);
    return [];
  } }]));
  db.$transaction = queries => Promise.all(queries);
  const { GET } = load("src/app/panel/exportar/route.ts", {
    "@/lib/db": { db }, "@/lib/auth": { requireOwner: () => ({ shop }) },
    "@/lib/data-export": { buildExportFiles },
    "@/lib/rate-limit": { PANEL_RATE_LIMIT_MESSAGE: "Espere.", consume(key, max, ms) {
      assert.deepEqual([key, max, ms], ["export:shop:s", 5, 900000]);
      return { limited };
    } },
  });
  const blocked = await GET();
  assert.equal(blocked.status, 429);
  assert.equal(await blocked.text(), "Espere.");
  assert.deepEqual(calls, []);
  limited = false;
  const response = await GET();
  assert.deepEqual(calls, models);
  assert.equal(response.headers.get("Content-Type"), "application/zip");
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.match(response.headers.get("Content-Disposition"), /^attachment; filename="local-datos-\d{4}-\d{2}-\d{2}\.zip"$/);
  const { unzipSync } = projectRequire(import.meta.url)("fflate");
  const archive = unzipSync(new Uint8Array(await response.arrayBuffer()));
  assert.equal(Object.keys(archive).length, 6);
  assert.equal(Buffer.from(archive["clientes.csv"]).toString(), "\uFEFFnombre;whatsapp;correo;notas;creado");
});

test("Los WhatsApp normalizados no llevan apóstrofo, pero un + con texto sí", () => {
  const csv = toCsv(["a"], [["+573001234567"], ["+SUMA(1)"]]);
  assert.ok(csv.includes("\r\n+573001234567\r\n"));
  assert.ok(csv.endsWith("'+SUMA(1)"));
});
