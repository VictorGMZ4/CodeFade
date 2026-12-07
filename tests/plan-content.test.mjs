import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { PLAN_FEATURE_IDS, PLAN_FEATURES } = require("@/lib/plan-features");
function loadMarketingModule(file, requireModule = require) {
  const source = fs.readFileSync(`src/app/_marketing/${file}.ts`, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: requireModule });
  return exports;
}

const contenido = loadMarketingModule("plan-content");
const { FEATURE_LINES, PLAN_CONTENT } = contenido;

test("Cada función tiene texto y cada plan anuncia las funciones que añade", () => {
  for (const funcion of PLAN_FEATURE_IDS) {
    const lineas = FEATURE_LINES[funcion];
    assert.ok(lineas?.length && lineas.every(linea => typeof linea === "string" && linea.trim()), funcion);
  }
  for (const [plan, anterior] of [["EQUIPO", "BASICO"], ["PRO", "EQUIPO"]]) {
    const nuevas = PLAN_FEATURES[plan].filter(funcion => !PLAN_FEATURES[anterior].includes(funcion));
    const esperadas = [...PLAN_FEATURE_IDS].filter(funcion => nuevas.includes(funcion)).flatMap(funcion => FEATURE_LINES[funcion]);
    assert.deepEqual([...PLAN_CONTENT[plan].includes], esperadas, plan);
  }
  const bloqueables = new Set(Object.values(FEATURE_LINES).flat());
  for (const linea of PLAN_CONTENT.BASICO.includes) assert.ok(!bloqueables.has(linea), linea);
});

test("La comparación refleja las funciones reales de cada plan", () => {
  const { PLAN_IDS } = require("@/lib/billing");
  const comparison = loadMarketingModule("plan-comparison", id => id === "./plan-content" ? contenido : require(id));
  const common = comparison.COMPARISON_ROWS.filter(row => !row.feature);
  assert.equal(common.length, 6);
  assert.ok(common.every(row => row.included.length === PLAN_IDS.length && row.included.every(Boolean)));
  const extras = comparison.COMPARISON_ROWS.filter(row => row.feature);
  assert.deepEqual(Array.from(extras, row => row.label), [...PLAN_FEATURE_IDS].flatMap(id => FEATURE_LINES[id]));
  for (const row of extras) assert.deepEqual([...row.included], [...PLAN_IDS].map(plan => PLAN_FEATURES[plan].includes(row.feature)));
});

test("Cada ficha aparece exactamente una vez en el menú de funciones", () => {
  const catalog = loadMarketingModule("features");
  assert.deepEqual(Array.from(catalog.FEATURE_GROUPS, group => group.items.length), [4, 4, 4]);
  const slugs = Array.from(catalog.FEATURE_GROUPS).flatMap(group => Array.from(group.items, item => item.slug));
  assert.equal(new Set(slugs).size, slugs.length);
  assert.deepEqual(slugs.toSorted(), Array.from(catalog.FEATURES, item => item.slug).sort());
  for (const slug of slugs) assert.equal(catalog.featureBySlug(slug)?.slug, slug);
});
