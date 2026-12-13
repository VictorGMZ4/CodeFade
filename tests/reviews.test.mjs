import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
function load(file, mocks) {
  const exports = {};
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  vm.runInNewContext(outputText, { exports, Date, process, require: id => id === "server-only" ? {} : mocks[id] ?? require(id) });
  return exports;
}

test("El cron vuelve a comprobar todos los filtros al reclamar y dos ejecuciones solo envían una vez", async () => {
  const now = new Date();
  const sent = [];
  let claimed = false;
  function filters(w) {
    assert.deepEqual(Array.from(w.status.in).sort(), ["BOOKED", "COMPLETED"]);
    assert.equal(w.shop.isDemo, false);
    assert.equal(w.customer.returnRemindersOffAt, null);
    assert.equal(w.review, null);
    assert.equal(w.reviewRequestedAt, null);
    assert.equal(+w.endsAt.gte, +now - 72 * 3600000);
    assert.equal(+w.endsAt.lte, +now - 3600000);
  }
  const api = load("src/lib/review-requests.ts", {
    "@/lib/db": { db: { appointment: {
      findMany: async ({ where }) => {
        filters(where);
        return [{ id: "a", shop: { name: "Local" }, customer: { name: "Laura", phone: "123" } }];
      },
      updateMany: async ({ where, data }) => {
        filters(where);
        assert.equal(where.id, "a");
        assert.equal(data.reviewRequestedAt, now);
        assert.match(data.reviewToken, /^[\w-]{24,}$/);
        if (claimed) return { count: 0 };
        claimed = true;
        return { count: 1 };
      },
    } } },
    "@/lib/notify": { sendReviewRequest: async msg => { sent.push(msg); return [{ ok: true }]; } },
  });
  const results = await Promise.all([1, 2].map(() => api.sendReviewRequests(now, "https://app.test/")));
  assert.equal(results.reduce((n, r) => n + r.sent, 0), 1);
  assert.equal(sent.length, 1);
  assert.match(sent[0].reviewUrl, /^https:\/\/app\.test\/resena\/[\w-]+$/);
});

test("La acción valida nota, comentario, vencimiento, duplicados y límites antes de publicar", async () => {
  const token = "a".repeat(24);
  let limited = "", visit = null, writes = 0, reads = 0;
  const db = { appointment: {
    findFirst: async ({ where }) => {
      reads++;
      assert.equal(where.reviewToken, token);
      assert.deepEqual(Array.from(where.status.in).sort(), ["BOOKED", "COMPLETED"]);
      assert.ok(Math.abs(+where.endsAt.gte - (Date.now() - 30 * 86400000)) < 10000);
      return visit && visit.endsAt >= where.endsAt.gte ? visit : null;
    },
    update: async ({ where, data }) => {
      assert.equal(where.review, null);
      assert.equal(where.reviewToken, token);
      assert.equal(data.review.create.customerName, "Laura M.");
      writes++;
    },
  } };
  const reviews = load("src/lib/reviews.ts", { "@/lib/db": { db } });
  const api = load("src/app/resena/[token]/actions.ts", {
    "@/lib/db": { db }, "@/lib/reviews": reviews, "next/cache": { revalidatePath() {} },
    "@/lib/rate-limit": { clientIp: async () => "ip", consume: async key => ({ limited: key.startsWith(limited) && !!limited }), RATE_LIMIT_MESSAGE: "Espera" },
  });
  function submit(rating, comment = "") {
    const form = new FormData();
    form.set("rating", rating);
    form.set("comment", comment);
    return api.submitReview(token, {}, form);
  }
  for (const rating of ["0", "6", "1.5"]) assert.ok((await submit(rating)).error);
  assert.ok((await submit("4", "x".repeat(501))).error);
  assert.equal(reads, 0);
  visit = { endsAt: new Date(Date.now() - 31 * 86400000) };
  assert.ok((await submit("4")).error);
  visit = { endsAt: new Date(), id: "a", shopId: "s", customer: { name: "Laura Martínez" }, shop: { slug: "local" }, review: { id: "r" } };
  assert.match((await submit("4")).message, /Ya calificaste/);
  visit.review = null;
  for (limited of ["review:ip:", "review:token:"]) assert.equal((await submit("4")).error, "Espera");
  assert.equal(writes, 0);
  limited = "";
  assert.ok((await submit("4")).message);
  assert.equal(writes, 1);
});

test("La moderación restringe la escritura al negocio del dueño", async () => {
  let hidden = false;
  const api = load("src/app/panel/resenas/actions.ts", {
    "@/lib/auth": { requireOwner: async () => ({ shop: { id: "propio", slug: "local" } }) },
    "@/lib/db": { db: { review: { updateMany: async ({ where, data }) => {
      assert.equal(where.shopId, "propio");
      if (where.id !== "propia") return { count: 0 };
      hidden = Boolean(data.hiddenAt);
      return { count: 1 };
    } } } }, "next/cache": { revalidatePath() {} },
  });
  await api.setReviewHidden("ajena", true);
  assert.equal(hidden, false);
  await api.setReviewHidden("propia", true);
  assert.equal(hidden, true);
  await api.setReviewHidden("propia", false);
  assert.equal(hidden, false);
});

test("El promedio público cuenta todas las visibles, incluso fuera de la página", async () => {
  const ratings = [5, 5, 5, 4, 4, 4, 1];
  const api = load("src/lib/reviews.ts", { "@/lib/db": { db: { review: {
    aggregate: async ({ where, _avg, _count }) => {
      assert.equal(where.shopId, "local");
      assert.equal(where.hiddenAt, null);
      assert.equal(_avg.rating, true);
      assert.equal(_count, true);
      return { _avg: { rating: ratings.reduce((a,b) => a+b) / ratings.length }, _count: ratings.length };
    },
  } } } });
  const summary = await api.reviewSummary("local", true);
  assert.equal(summary.average, "4,0");
  assert.equal(summary.count, 7);
});
