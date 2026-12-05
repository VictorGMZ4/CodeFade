import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { projectRequire } from "./_project-require.mjs";

const require = projectRequire(import.meta.url);
const { PLAN_FEATURE_IDS, PLAN_FEATURES } = require("@/lib/plan-features");
const contenido = {};
const fuente = fs.readFileSync("src/app/_marketing/plan-content.ts", "utf8");
const { outputText } = ts.transpileModule(fuente, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
vm.runInNewContext(outputText, { exports: contenido, require });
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
