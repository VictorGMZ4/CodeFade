// require para las pruebas: resuelve los módulos puros del proyecto que las
// acciones importan con el alias "@/" (sin servidor ni base de datos).
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { createRequire } from "node:module";

const PURE = { "@/lib/billing": "src/lib/billing.ts", "@/lib/admin": "src/lib/admin.ts", "@/lib/wompi-signature": "src/lib/wompi-signature.ts", "@/lib/time": "src/lib/time.ts", "@/lib/push-payload": "src/lib/push-payload.ts", "@/lib/plan-features": "src/lib/plan-features.ts" };
PURE["@/lib/manage-token"] = "src/lib/manage-token.ts";
const loaded = new Map();
PURE["@/lib/onboarding"] = "src/lib/onboarding.ts";
PURE["@/lib/cron-summary"] = "src/lib/cron-summary.ts";
PURE["@/lib/diagnosis"] = "src/lib/diagnosis.ts";
PURE["@/lib/diagnosis-email"] = "src/lib/diagnosis-email.ts";
PURE["@/lib/cron-auth"] = "src/lib/cron-auth.ts";
PURE["@/lib/day-summary"] = "src/lib/day-summary.ts";
PURE["@/lib/colors"] = "src/lib/colors.ts";
PURE["@/lib/search-text"] = "src/lib/search-text.ts";
PURE["@/lib/day-gauge"] = "src/lib/day-gauge.ts";

function loadPure(file, base) {
  if (!loaded.has(file)) {
    const output = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    const exports = {};
    vm.runInNewContext(output, { exports, Date, process, Buffer, require: base });
    loaded.set(file, exports);
  }
  return loaded.get(file);
}

export function projectRequire(url) {
  const base = createRequire(url);
  const require = (id) => (id in PURE ? loadPure(PURE[id], require) : base(id));
  return Object.assign(require, { resolve: base.resolve });
}
