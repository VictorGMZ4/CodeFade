import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// AppTuServicio le habla de «usted» al dueño, pero lo que ve el cliente final
// (reserva, su cita, el aviso de demasiados intentos) va en «tú», como le
// habla el negocio. Esta prueba evita que una conversión masiva lo cambie.

const rateLimit = fs.readFileSync("src/lib/rate-limit.ts", "utf8");

test("El aviso de demasiados intentos del cliente sigue en «tú» y el del panel en «usted»", () => {
  assert.match(rateLimit, /export const RATE_LIMIT_MESSAGE = "Demasiados intentos\. Espera unos minutos e inténtalo de nuevo\.";/);
  assert.match(rateLimit, /export const PANEL_RATE_LIMIT_MESSAGE = "Demasiados intentos\. Espere unos minutos e inténtelo de nuevo\.";/);
});

test("La reserva y la gestión de la cita usan el aviso del cliente, no el del panel", () => {
  for (const file of ["src/app/b/[slug]/actions.ts", "src/app/cita/[token]/actions.ts"]) {
    const source = fs.readFileSync(file, "utf8");
    assert.match(source, /RATE_LIMIT_MESSAGE/, file);
    assert.doesNotMatch(source, /PANEL_RATE_LIMIT_MESSAGE/, file);
  }
});
