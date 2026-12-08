import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// El checkout puede tener CRLF (core.autocrlf): se normaliza a LF.
const read = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const exported = (source) => [...source.matchAll(/export async function (\w+)\(([^)]*)\)\s*(?::[^{]+)?\{\n([^\n]*)/g)];

test("Toda acción del administrador exige el código además del correo", () => {
  for (const file of ["src/app/actions/admin.ts", "src/app/actions/admin-users.ts"]) {
    const actions = exported(read(file));
    assert.ok(actions.length >= 3, file);
    for (const [, name, , firstLine] of actions) assert.match(firstLine, /await requireAdmin\(\)/, `${file}: ${name}`);
  }
  const auth = read("src/lib/auth.ts");
  assert.match(auth, /requireAdmin = cache\(async \(\) => \{\n  const user = await requireAdminIdentity\(\);\n  if \(!\(await hasAdminSession\(user\.id, user\.sessionVersion\)\)\) redirect\("\/admin\/verificar"\);/);
});

test("Las páginas del administrador usan requireAdmin y solo la del código usa la identidad", () => {
  const pages = ["page.tsx", "negocios/page.tsx", "negocios/[id]/page.tsx", "usuarios/page.tsx", "cobros/page.tsx", "envios/page.tsx", "historial/page.tsx"];
  for (const page of pages) assert.match(read(`src/app/admin/${page}`), /await requireAdmin\(\)/, page);
  assert.match(read("src/app/admin/verificar/page.tsx"), /await requireAdminIdentity\(\)/);
  const login = read("src/app/actions/admin-login.ts");
  assert.equal((login.match(/await requireAdminIdentity\(\)/g) ?? []).length, 2);
});

test("El código vence, se cuenta antes de comparar, se usa una vez y la cookie es estricta", () => {
  const login = read("src/app/actions/admin-login.ts");
  assert.match(login, /attempts: \{ lt: ADMIN_CODE_MAX_ATTEMPTS \}/);
  assert.ok(login.indexOf("attempts: { increment: 1 }") < login.indexOf("sameHash("));
  assert.match(login, /expiresAt: \{ gt: now \}/);
  assert.match(login, /where: \{ id: latest\.id, usedAt: null \}, data: \{ usedAt: now \}/);
  assert.match(login, /consume\(`admin-code:send:\$\{user\.id\}`/);
  assert.match(login, /consume\(`admin-code:verify:\$\{user\.id\}`/);
  const session = read("src/lib/admin-session.ts");
  assert.match(session, /sameSite: "strict"/);
  assert.match(session, /httpOnly: true/);
  assert.match(session, /audience: AUDIENCE/);
  // Una sesión de administrador no sirve como sesión normal.
  assert.match(read("src/lib/session.ts"), /payload\.aud !== undefined\) return null/);
});

test("Un usuario bloqueado no tiene sesión, no ingresa ni recupera la contraseña", () => {
  assert.match(read("src/lib/auth.ts"), /return user && !user\.blockedAt && user\.sessionVersion === session\.version/);
  const auth = read("src/app/actions/auth.ts");
  assert.match(auth, /if \(user\.blockedAt\) return \{ message: "Su acceso está bloqueado/);
  assert.match(auth, /if \(user && !user\.blockedAt\) \{\n    try \{\n      await issuePasswordReset\(user\);/);
  assert.match(auth, /if \(!owner \|\| owner\.blockedAt\) return false;/);
  const users = read("src/app/actions/admin-users.ts");
  assert.match(users, /user\.id === admin\.id\) return;/);
  assert.match(users, /blockedAt: new Date\(\), sessionVersion: \{ increment: 1 \}/);
});

test("Con plan cortesía no se puede ir a pagar y los recordatorios para volver lo incluyen", () => {
  assert.match(read("src/app/actions/payments.ts"), /if \(shop\.billingExemptAt\) redirect\("\/panel\/plan"\);/);
  const reminders = read("src/lib/return-reminders.ts");
  assert.match(reminders, /s\."paidUntil" > \$\{now\} OR s\."billingExemptAt" IS NOT NULL/);
  assert.match(reminders, /s\."billingExemptAt" IS NULL AND s\."trialEndsAt" > \$\{now\}/);
});

test("El cron guarda su resultado y limpia las ejecuciones de más de 30 días", () => {
  const cron = read("src/app/api/cron/reminders/route.ts");
  assert.match(cron, /db\.cronRun\.create/);
  assert.match(cron, /"CronRun" WHERE "startedAt" < \$\{hours\(24 \* 30\)\}/);
});

test("Cerrar sesión borra también la sesión de administrador y no se bloquea a otro administrador", () => {
  assert.match(read("src/app/actions/auth.ts"), /await deleteSession\(\);\n  \/\/ [^\n]*\n  await deleteAdminSession\(\);/);
  const users = read("src/app/actions/admin-users.ts");
  assert.match(users, /user\.id === admin\.id \|\| isAdminEmail\(user\.email\)\) return;/);
  assert.match(read("src/app/actions/admin-login.ts"), /consume\(`admin-code:verify:\$\{user\.id\}`, 5, WINDOW_MS\)/);
  assert.doesNotMatch(read("src/lib/notify.ts"), /subject: `Código de administrador: \$\{code\}/);
});
