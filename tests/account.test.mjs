import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

function load(file, mocks) {
  const exports = {};
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  vm.runInNewContext(outputText, { exports, require(id) {
    assert.ok(id in mocks, id);
    return mocks[id];
  } });
  return exports;
}

function deletion({ demo = false, fail = false } = {}) {
  const log = [];
  const memberships = [["solo", "OWNER", 1], ["shared", "OWNER", 2], ["staff", "STAFF", 1]]
    .map(([shopId, role, owners]) => ({ shopId, role, shop: {
      isDemo: demo && shopId === "solo", _count: { memberships: owners },
    } }));
  const images = [{ id: "solo", logoUrl: "logo", coverUrl: "cover", barbers: [{ photoUrl: "portrait" }], photos: [{ url: "gallery" }] }];
  Object.assign(memberships[0].shop, images[0]);
  const findMany = ({ where }) => {
    assert.equal(where.userId, "user");
    return memberships;
  };
  const shopImages = { findMany: () => images };
  const tx = {
    membership: { findMany, delete: ({ where }) => log.push(["membership", where.userId_shopId.shopId]) },
    appointment: { deleteMany: ({ where }) => log.push(["appointments", where.shopId]) },
    shop: { ...shopImages, delete: ({ where }) => log.push(["shop", where.id]) },
    user: { delete: ({ where }) => log.push(["user", where.id]) },
  };
  const db = { shop: shopImages, $transaction: async fn => {
    log.push("begin");
    const result = await fn(tx);
    if (fail) throw Error("rollback");
    log.push("commit");
    return result;
  } };
  const { deleteAccount } = load("src/lib/account-deletion.ts", {
    "server-only": {}, "@/lib/db": { db }, "@/lib/storage": { deletePublicImage: url => log.push(url) },
  });
  return { run: (confirmed = "solo") => deleteAccount("user", confirmed), log };
}

test("Borra citas antes del negocio exclusivo y conserva los negocios compartidos y de empleados", async () => {
  const h = deletion();
  await h.run();
  assert.deepEqual(h.log.slice(0, 6), ["begin", ["appointments", "solo"], ["shop", "solo"], ["membership", "shared"], ["user", "user"], "commit"]);
  assert.deepEqual(h.log.slice(6).sort(), ["cover", "gallery", "logo", "portrait"]);
});

test("No borra un negocio exclusivo distinto del confirmado", async () => {
  const h = deletion();
  await assert.rejects(h.run(null), /otro negocio/);
  await assert.rejects(deletion().run("shared"), /otro negocio/);
  assert.ok(!h.log.includes("commit"));
});

test("Protege el negocio demo y conserva imágenes si falla la transacción", async () => {
  const demo = deletion({ demo: true });
  await assert.rejects(demo.run(), /demostración/);
  assert.deepEqual(demo.log, ["begin"]);
  const failed = deletion({ fail: true });
  await assert.rejects(failed.run(), /rollback/);
  assert.ok(!failed.log.includes("logo"));
});

class OtherShopsError extends Error {}
function action({ password = "correcta", confirmation = " CAFÉ ", demo = false, limited = false, isOwner = true, otherShop = false } = {}) {
  const calls = [];
  const { deleteMyAccount } = load("src/app/actions/account.ts", {
    "@/lib/auth": { requireShop: () => ({ user: { id: "user" }, shop: { id: "shop", name: "Café", isDemo: demo }, isOwner }) },
    "@/lib/rate-limit": { consume: (key, max, ms) => {
      assert.deepEqual([key, max, ms], ["delete-account:user:user", 5, 900000]);
      return { limited };
    }, PANEL_RATE_LIMIT_MESSAGE: "Espere." },
    "@/lib/db": { db: { user: { findUnique: () => ({ passwordHash: "hash" }) } } },
    "bcryptjs": { compare: (raw, hash) => raw === "correcta" && hash === "hash" },
    "@/lib/account-deletion": { OtherShopsError, deleteAccount: (id, shopId) => {
      if (otherShop) throw new OtherShopsError("otro");
      calls.push(id, shopId);
    } },
    "@/lib/session": { deleteSession: () => calls.push("logout") },
    "next/navigation": { redirect: url => { calls.push(url); throw Error("redirect"); } },
  });
  return { calls, run: () => deleteMyAccount(undefined, new Map(Object.entries({ password, confirmation }))) };
}

test("Rechaza contraseña, nombre sin tilde, demo y exceso de intentos", async () => {
  for (const [options, field, message] of [
    [{ password: "incorrecta" }, "password", "La contraseña no es correcta."],
    [{ confirmation: "Cafe" }, "confirmation", "Escriba el nombre del negocio tal como aparece."],
    [{ demo: true }, null, "El negocio de demostración no se puede borrar."],
    [{ limited: true }, null, "Espere."],
  ]) {
    const h = action(options);
    const state = await h.run();
    assert.equal(field ? state.errors[field][0] : state.message, message);
    assert.deepEqual(h.calls, []);
  }
});

test("El dueño confirma sin distinguir mayúsculas y el empleado solo necesita su contraseña", async () => {
  for (const [options, shopId] of [[{}, "shop"], [{ isOwner: false, confirmation: "" }, null]]) {
    const h = action(options);
    await assert.rejects(h.run(), /redirect/);
    assert.deepEqual(h.calls, ["user", shopId, "logout", "/?cuenta=borrada"]);
  }
});

test("Si es dueño de otro negocio no borra nada y lo explica", async () => {
  const h = action({ otherShop: true });
  assert.match((await h.run()).message, /otro negocio/);
  assert.deepEqual(h.calls, []);
});
