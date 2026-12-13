import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function load(file, env = {}) {
  const output = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  vm.runInNewContext(output, { exports, require, process: { env } });
  return exports;
}

const sentry = load("src/lib/sentry-options.ts");

test("Los enlaces privados nunca salen hacia Sentry", () => {
  assert.equal(sentry.scrubUrl("https://app.test/cita/AbC_123-xyz?nueva=1"), "https://app.test/cita/[token]?nueva=1");
  assert.equal(sentry.scrubUrl("/baja/AbC_123-xyz"), "/baja/[token]");
  assert.equal(sentry.scrubUrl("/resena/AbC_123-xyz"), "/resena/[token]");
  assert.equal(sentry.scrubUrl("/cita/tok123/reprogramar"), "/cita/[token]/reprogramar");
  assert.equal(sentry.scrubUrl("GET /restablecer/secreto"), "GET /restablecer/[token]");
  assert.equal(sentry.scrubUrl("/panel/clientes"), "/panel/clientes");
  assert.equal(sentry.scrubUrl("Unique constraint failed: ana.perez@correo.com"), "Unique constraint failed: [correo]");
  assert.equal(sentry.scrubUrl("phone +57 300 123 4567 no válido"), "phone [teléfono] no válido");
});

test("Los textos de cualquier parte del evento se limpian (contextos, excepciones, etiquetas)", () => {
  const event = sentry.scrubEvent({
    request: { url: "/cita/abc" },
    contexts: { nextjs: { request_path: "/cita/tok123/reprogramar", router_path: "/cita/[token]/reprogramar" } },
    exception: { values: [{ type: "Error", value: "No existe la cita de ana@x.co en /cita/zzz" }] },
    tags: { ruta: "/restablecer/secreto" },
    extra: { anidado: [{ telefono: "3001234567" }] },
  });
  assert.equal(event.contexts.nextjs.request_path, "/cita/[token]/reprogramar");
  assert.equal(event.exception.values[0].value, "No existe la cita de [correo] en /cita/[token]");
  assert.equal(event.tags.ruta, "/restablecer/[token]");
  assert.equal(event.extra.anidado[0].telefono, "[teléfono]");
});

test("El evento pierde cookies, cabeceras, cuerpo y usuario", () => {
  const event = sentry.scrubEvent({
    request: { url: "https://app.test/cita/tok", cookies: { s: "x" }, headers: { cookie: "s=x" }, data: { phone: "300" }, query_string: "a=1" },
    user: { email: "a@b.c", ip_address: "1.2.3.4" },
    transaction: "/cita/tok",
    breadcrumbs: [{ message: "fetch /cita/tok", data: { url: "/restablecer/abc", status: 200 } }],
    message: "boom",
  });
  assert.deepEqual({ ...event.request }, { url: "https://app.test/cita/[token]" });
  assert.equal(event.user, undefined);
  assert.equal(event.transaction, "/cita/[token]");
  assert.equal(event.breadcrumbs[0].message, "fetch /cita/[token]");
  assert.equal(event.breadcrumbs[0].data.url, "/restablecer/[token]");
  assert.equal(event.breadcrumbs[0].data.status, 200);
  assert.equal(event.message, "boom");
  const collection = sentry.dataCollection();
  assert.equal(collection.cookies, false);
  assert.equal(collection.httpHeaders, false);
  assert.equal(collection.httpBodies.length, 0);
});

async function cspFor(nodeEnv) {
  const config = load("next.config.ts", { NODE_ENV: nodeEnv }).default;
  const [{ headers }] = await config.headers();
  return headers.find((h) => h.key === "Content-Security-Policy").value;
}

test("La CSP de producción bloquea iframes, objetos y scripts de otros sitios", async () => {
  const csp = await cspFor("production");
  for (const rule of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self' https://checkout.wompi.co", "upgrade-insecure-requests"]) {
    assert.ok(csp.includes(rule), `falta ${rule}`);
  }
  assert.ok(!csp.includes("unsafe-eval"), "unsafe-eval solo en desarrollo");
  assert.ok(!/script-src[^;]*https?:/.test(csp), "sin scripts de otros dominios");
  assert.ok((await cspFor("development")).includes("'unsafe-eval'"));
  assert.ok(csp.includes("frame-src 'none'") && !csp.includes("vercel.live"), "la barra de Vercel solo en vistas previas");
});
