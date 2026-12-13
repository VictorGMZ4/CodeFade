import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { projectRequire } from "./_project-require.mjs";
const require = projectRequire(import.meta.url);

// Ejecuta los manejadores del componente con estado persistente entre renders.
// Las peticiones se controlan para reproducir respuestas fuera de orden.
function harness(actions, props, file = "src/app/b/[slug]/booking-flow.tsx", component = "BookingFlow") {
  const cells = [], effects = [], jobs = [];
  let index = 0;
  const state = initial => {
    const i = index++;
    if (!(i in cells)) cells[i] = typeof initial === "function" ? initial() : initial;
    return [cells[i], next => { cells[i] = typeof next === "function" ? next(cells[i]) : next; }];
  };
  const transition = fn => { const job = fn(); if (job?.then) jobs.push(job); };
  const react = {
    useState: state,
    useRef: value => state(() => ({ current: value }))[0],
    useId: () => state(() => `id-${index}`)[0],
    useEffect: (fn, deps) => { const i = index++; if (!(i in cells) || deps.some((v, j) => v !== cells[i][j])) { cells[i] = deps; effects.push(fn); } },
    useTransition: () => [false, transition], startTransition: transition,
    useSyncExternalStore: () => "https://example.com",
    useActionState: (fn, initial) => { const [value, set] = state(initial); return [value, async data => { set(await fn(value, data)); }, false]; },
  };
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const jsx = (type, props) => ({ type, props });
  vm.runInNewContext(source, { exports, Intl, requestAnimationFrame: fn => fn(), FormData: class { constructor(form) { this.values = form.values; } }, require: id => {
    if (id === "react") return react;
    if (id === "@/lib/search-text") return require(id);
    if (id === "react/jsx-runtime") return { jsx, jsxs: jsx };
    if (id === "./month-calendar") return { MonthCalendar: function MonthCalendar() {}, SkeletonGrid: function SkeletonGrid() {} };
    if (id === "./actions") return actions;
    if (id.startsWith("@/app/actions/")) return actions;
    return new Proxy({}, { get: (_, key) => key === "cx" || key === "buttonClass" ? () => "" : key });
  } });
  return { render: () => { index = 0; const tree = exports[component](props); while (effects.length) effects.shift()(); return tree; }, jobs };
}
function nodes(tree) {
  if (!tree || typeof tree !== "object") return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
}
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };

test("La reserva combina categoría y búsqueda sin perder el servicio elegido", () => {
  const services = ["Manicura", "Gel", "Corte", "Tinte", "Mechas", "Masáje"].map((name, i) => ({
    id: String(i), name, category: ["Uñas", "Uñas", "Cabello", "Cabello", "Cabello", null][i],
  }));
  const render = list => harness({}, { ...props, services: list, barbers: [], initialServiceId: "0" });
  const flow = render(services);
  const tree = () => nodes(flow.render());
  const choices = () => tree().filter(n => n.props.name === "service");
  const chip = name => tree().find(n => n.type === "button" && n.props.children === name);
  const search = value => tree().find(n => n.props.type === "search").props.onChange({ target: { value } });
  assert.equal(chip("Todos")?.props["aria-pressed"], true);
  chip("Cabello").props.onClick();
  assert.equal(choices().length, 3);
  search("uNas");
  assert.ok(tree().some(n => n.props.children === "No encontramos ese servicio."));
  chip("Limpiar filtro").props.onClick();
  assert.equal(choices().length, 6);
  assert.equal(choices()[0].props.checked, true);
  search("uNas");
  assert.equal(choices().length, 2);
  search("MASAJE");
  assert.equal(choices().length, 1);
  const small = nodes(render(services.slice(0, 5)).render());
  assert.ok(!small.some(n => n.props.type === "search"));
  assert.ok(small.some(n => n.props.children === "Todos"));
  assert.ok(!nodes(render(services.slice(0, 2)).render()).some(n => "aria-pressed" in n.props));
});
const props = { slug: "shop", services: [{ id: "s", name: "Corte", price: "$1", duration: "30 min" }], barbers: [{ id: "b", name: "Luis" }], timezone: "UTC" };

test("Una conexión interrumpida permite reintentar los días del mismo servicio y profesional", async () => {
  const calls = [];
  const flow = harness({ fetchOpenDays: async (...args) => {
    calls.push(args);
    if (calls.length === 1) throw new Error("sin conexión");
    return { days: ["2027-01-01"], firstSlots: ["2027-01-01T12:00:00Z"] };
  } }, props);
  flow.render();
  await Promise.all(flow.jobs);
  const retry = nodes(flow.render()).find(n => n.type === "button" && n.props.children === "Reintentar");
  assert.ok(retry, "El aviso debe permitir repetir la consulta");
  retry.props.onClick();
  await Promise.all(flow.jobs);
  assert.deepEqual(calls, [["shop", "s", "b", undefined], ["shop", "s", "b", undefined]]);
  assert.ok(nodes(flow.render()).some(n => n.props?.children === "12:00"));
});

async function settle(flow) {
  for (let i = 0; i < flow.jobs.length; i++) await flow.jobs[i];
  return nodes(flow.render());
}

test("La agenda llena y el límite temporal muestran avisos distintos", async () => {
  for (const limited of [false, true]) {
    const result = limited ? { error: "rate_limited" } : { days: [], firstSlots: [] };
    const flow = harness({ fetchOpenDays: async () => result }, props);
    flow.render();
    const tree = await settle(flow);
    const text = tree.map(n => n.props?.children).filter(value => typeof value === "string").join(" ");
    assert.equal(/no quedan horarios/i.test(text), !limited);
    assert.equal(/(5|cinco) minutos/i.test(text), limited);
  }
});

test("Reintentar los horarios conserva el día que había seleccionado el cliente", async () => {
  const first = "2027-01-01", chosen = "2027-01-02", requests = [];
  const flow = harness({
    fetchOpenDays: async () => ({ days: [first, chosen], firstSlots: [first + "T12:00:00Z"] }),
    fetchSlots: async (...args) => {
      requests.push(args);
      if (requests.length === 1) throw new Error("sin conexión");
      return [chosen + "T15:00:00Z"];
    },
  }, props);
  flow.render();
  let tree = await settle(flow);
  tree.find(n => n.props?.openDays).props.onSelect(chosen);
  tree = await settle(flow);
  tree.find(n => n.type === "button" && n.props.children === "Reintentar").props.onClick();
  tree = await settle(flow);
  assert.deepEqual(requests, Array(2).fill(["shop", "s", "b", chosen]));
  assert.equal(tree.find(n => n.props?.openDays).props.selected, chosen);
  assert.ok(tree.some(n => n.props?.children === "15:00"));
});

test("Dos clientes eligen el último turno: el segundo puede elegir otro día sin perder sus datos", async () => {
  const day = "2027-01-31", nextDay = "2027-02-01";
  const available = new Map([[day, [day + "T12:00:00Z"]], [nextDay, [nextDay + "T15:00:00Z"]]]);
  const actions = {
    fetchOpenDays: async (_slug, _service, _barber, selectedDay) => ({
      days: [...available.keys()], firstSlots: available.values().next().value ?? [],
      selectedSlots: available.get(selectedDay) ?? [],
    }),
    fetchSlots: async (_slug, _service, _barber, date) => available.get(date) ?? [],
    book: async () => available.delete(day) ? undefined : { code: "SLOT_TAKEN", error: "El turno ya se ocupó." },
  };
  const first = harness(actions, props), second = harness(actions, props);
  for (const flow of [first, second]) {
    flow.render();
    const tree = await settle(flow);
    tree.find(n => n.props?.children === "12:00").props.onClick();
  }
  const fields = { name: "Ana", phone: "3001234567", email: "ana@example.com", notes: "Por la tarde" };
  for (const [name, value] of Object.entries(fields)) {
    nodes(second.render()).find(n => n.props?.name === name).props.onChange({ target: { value } });
  }
  for (const flow of [first, second]) {
    nodes(flow.render()).find(n => n.type === "form").props.onSubmit({ preventDefault() {}, currentTarget: { values: fields } });
    await settle(flow);
  }
  let tree = nodes(second.render());
  const calendar = tree.find(n => n.props?.openDays);
  assert.deepEqual([...calendar.props.openDays], [nextDay], "El calendario elimina el día agotado");
  const next = tree.find(n => n.type === "button" && /siguiente día disponible/i.test(n.props.children));
  assert.ok(next, "Se ofrece pasar al siguiente día");
  next.props.onClick();
  tree = await settle(second);
  assert.equal(tree.find(n => n.props?.openDays).props.month, "2027-02");
  tree.find(n => n.props?.children === "15:00").props.onClick();
  tree = nodes(second.render());
  for (const [name, value] of Object.entries(fields)) assert.equal(tree.find(n => n.props?.name === name).props.value, value);
});

test("Un fallo al actualizar el turno ocupado permite repetir la consulta del día perdido", async () => {
  const day = "2027-02-01", earlier = "2027-01-31";
  const selected = [];
  const flow = harness({
    fetchOpenDays: async (_slug, _service, _barber, date) => {
      selected.push(date);
      if (selected.length === 2) throw new Error("sin conexión");
      if (date) return { days: [earlier], firstSlots: [earlier + "T10:00:00Z"], selectedSlots: [] };
      return { days: [day], firstSlots: [day + "T12:00:00Z"] };
    },
    book: async () => ({ code: "SLOT_TAKEN", error: "Turno ocupado" }),
  }, props);
  flow.render();
  let tree = await settle(flow);
  tree.find(n => n.props?.children === "12:00").props.onClick();
  nodes(flow.render()).find(n => n.type === "form").props.onSubmit({ preventDefault() {}, currentTarget: { values: {} } });
  tree = await settle(flow);
  tree.find(n => n.props?.children === "Reintentar").props.onClick();
  tree = await settle(flow);
  assert.deepEqual(selected, [undefined, day, day]);
  const calendar = tree.find(n => n.props?.openDays);
  assert.deepEqual([...calendar.props.openDays], [earlier]);
  assert.equal(calendar.props.month, "2027-01");
  assert.ok(!tree.some(n => n.type === "button" && /siguiente día/i.test(n.props.children)));
});

test("Regla vacía sigue vacía al inicializar y elegir personalizado", () => {
  const changes = [];
  const h = harness({}, { label: "Antelación", name: "lead", value: "", presets: [], units: [{ label: "minutos", factor: 1 }], onChange: value => changes.push(value) }, "src/app/panel/ajustes/rule-field.tsx", "RuleField");
  let tree = h.render();
  assert.equal(nodes(tree).find(n => n.props?.type === "number").props.value, "");
  nodes(tree).find(n => n.type === "select").props.onChange({ target: { value: "custom" } });
  tree = h.render();
  assert.equal(nodes(tree).find(n => n.props?.type === "number").props.value, "");
  assert.deepEqual(changes, [""]);
});

test("Regla muestra y oculta su explicación con un botón accesible", () => {
  const info = "Cada cuántos minutos se ofrecen horas.";
  const h = harness({}, { label: "Turnos cada", name: "slot", value: "20", presets: [{ value: 20, label: "20 minutos" }], units: [{ label: "minutos", factor: 1 }], info, onChange() {} }, "src/app/panel/ajustes/rule-field.tsx", "RuleField");
  let tree = nodes(h.render());
  const button = tree.find(n => n.type === "button");
  assert.equal(button.props.type, "button");
  assert.equal(button.props["aria-expanded"], false);
  assert.ok(!tree.some(n => n.props?.children === info));
  button.props.onClick();
  tree = nodes(h.render());
  const open = tree.find(n => n.type === "button");
  const panel = tree.find(n => n.props?.children === info);
  assert.equal(open.props["aria-expanded"], true);
  assert.equal(open.props["aria-controls"], panel.props.id);
  assert.ok(tree.some(n => n.type === "label" && n.props.htmlFor === tree.find(m => m.type === "select").props.id));
});

test("Ausencia guardada restaura todo el día", async () => {
  const h = harness({ addTimeOff: async () => ({ ok: true }) }, { barberId: "b", today: "2027-01-01" }, "src/app/panel/equipo/[id]/time-off-form.tsx", "TimeOffForm");
  let tree = h.render();
  nodes(tree).find(n => n.props?.name === "allDay").props.onChange({ target: { checked: false } });
  tree = h.render();
  tree.props.onSubmit({ preventDefault() {}, currentTarget: { values: {} } });
  await Promise.all(h.jobs); h.render(); tree = h.render();
  assert.equal(nodes(tree).find(n => n.props?.name === "allDay").props.checked, true);
  assert.ok(!nodes(tree).some(n => n.props?.name === "fromTime"));
});

test("Enlace inválido bloquea los campos y permite pedir otro", async () => {
  const h = harness({ resetPassword: async () => ({ message: "Este enlace ya no es válido. Pida uno nuevo.", invalidToken: true }) }, { token: "token" }, "src/app/(auth)/restablecer/[token]/reset-form.tsx", "ResetForm");
  h.render().props.onSubmit({ preventDefault() {}, currentTarget: { values: {} } });
  await Promise.all(h.jobs);
  const tree = h.render();
  for (const field of nodes(tree).filter(n => n.props?.type === "password" || n.props?.type === "submit")) assert.equal(field.props.disabled, true);
  assert.ok(nodes(tree).some(n => n.props?.href === "/recuperar"));
});

test("Anuncio de copiar es hermano del botón", () => {
  const h = harness({}, { url: "/b/shop" }, "src/app/panel/copy-link.tsx", "CopyLink");
  const tree = h.render();
  const button = nodes(tree).find(n => n.props?.onClick);
  assert.ok(!nodes(button).some(n => n.props?.["aria-live"]));
  assert.ok(tree.props.children.some(n => n?.props?.["aria-live"] === "polite"));
});
test("Reserva conserva formulario ante error general y solo recarga con SLOT_TAKEN", async () => {
  for (const code of [undefined, "SLOT_TAKEN"]) {
    let reads = 0;
    const h = harness({
      fetchOpenDays: async (_slug, _service, _barber, selectedDay) => {
        if (selectedDay) reads++;
        return { days: ["2027-01-01"], firstSlots: ["2027-01-01T12:00:00Z"], selectedSlots: ["2027-01-01T13:00:00Z"] };
      },
      book: async () => ({ error: "Mensaje de error", code }),
    }, props);
    h.render(); await Promise.all(h.jobs);
    let tree = h.render();
    nodes(tree).find(n => n.type === "button" && n.props.children === "12:00").props.onClick();
    tree = h.render();
    const values = { name: "Ana", phone: "+573001234567", email: "ana@example.com", notes: "Nota personal" };
    for (const [name, value] of Object.entries(values)) {
      const field = nodes(tree).find(n => n.props?.name === name);
      assert.equal(typeof field.props.onChange, "function");
      field.props.onChange({ target: { value } });
    }
    tree = h.render();
    const form = nodes(tree).find(n => n.type === "form");
    let prevented = false;
    assert.equal(typeof form.props.onSubmit, "function");
    form.props.onSubmit({ preventDefault: () => { prevented = true; }, currentTarget: { values: { name: "Ana" } } });
    await Promise.all(h.jobs);
    tree = h.render();
    assert.equal(prevented, true);
    assert.equal(reads, code ? 1 : 0);
    assert.equal(nodes(tree).some(n => n.type === "form"), !code);
    assert.ok(nodes(tree).some(n => n.props?.children === "Mensaje de error"));
    nodes(tree).find(n => n.type === "button" && n.props.children === (code ? "13:00" : "12:00")).props.onClick();
    tree = h.render();
    for (const [name, value] of Object.entries(values)) assert.equal(nodes(tree).find(n => n.props?.name === name).props.value, value);
    assert.ok(!nodes(tree).some(n => n.props?.children === "Mensaje de error"));
  }
});
test("Respuesta antigua de días no cambia el servicio más reciente", async () => {
  const old = deferred(), latest = deferred();
  const reads = [];
  // Las acciones reciben slug primero.
  const actions = { fetchOpenDays: (_slug, service) => service === "s" ? old.promise : latest.promise, fetchSlots: async (_slug, service) => { reads.push(service); return []; } };
  const flow = harness(actions, { ...props, services: [...props.services, { id: "s2", name: "Otro" }] });
  let tree = flow.render();
  nodes(tree).filter(n => n.props?.name === "service")[0].props.onChange();
  tree = flow.render();
  nodes(tree).filter(n => n.props?.name === "service")[1].props.onChange();
  latest.resolve({ days: ["2027-02-02"], firstSlots: [] }); await Promise.resolve(); await Promise.resolve();
  old.resolve({ days: ["2027-01-01"], firstSlots: [] }); await Promise.all(flow.jobs);
  // Los turnos del primer día vienen con los días: no hace falta pedirlos aparte.
  assert.deepEqual(reads, []);
  assert.ok(nodes(flow.render()).some(n => n.props?.selected === "2027-02-02"));
});
test("Respuesta antigua de horarios no reemplaza el día seleccionado", async () => {
  const old = deferred(), latest = deferred();
  const h = harness({ fetchOpenDays: async () => ({ days: ["2027-01-01", "2027-01-02"], firstSlots: ["2027-01-01T11:00:00Z"] }), fetchSlots: (_slug, _service, _barber, day) => day === "2027-01-02" ? old.promise : latest.promise }, props);
  h.render(); await h.jobs[0];
  // Primero el día 2 (respuesta lenta) y luego el día 1 (respuesta rápida).
  nodes(h.render()).find(n => n.props?.onSelect).props.onSelect("2027-01-02");
  nodes(h.render()).find(n => n.props?.onSelect).props.onSelect("2027-01-01");
  latest.resolve(["2027-01-01T12:00:00Z"]); await Promise.resolve(); await Promise.resolve();
  old.resolve(["2027-01-02T14:00:00Z"]); await Promise.all(h.jobs);
  const tree = h.render();
  assert.ok(nodes(tree).some(n => n.type === "button" && n.props.children === "12:00"));
  assert.ok(!nodes(tree).some(n => n.type === "button" && n.props.children === "14:00"));
});
