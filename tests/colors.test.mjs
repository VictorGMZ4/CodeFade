import { test } from "node:test";
import assert from "node:assert/strict";
import { projectRequire } from "./_project-require.mjs";

const { PALETTE, INK, contrastRatio, colorFor, isColorId, paletteColor, brandVars, toneVars, DEFAULT_BRAND_COLOR } = projectRequire(import.meta.url)("@/lib/colors");

test("cada color de la paleta se lee: texto azul noche sobre base, y deep sobre blanco y sobre soft", () => {
  for (const c of PALETTE) {
    assert.ok(contrastRatio(c.base, INK) >= 4.5, `${c.id}: base vs tinta ${contrastRatio(c.base, INK).toFixed(2)}`);
    assert.ok(contrastRatio(c.hover, INK) >= 4.5, `${c.id}: hover vs tinta`);
    assert.ok(contrastRatio(c.deep, "#ffffff") >= 4.5, `${c.id}: deep vs blanco ${contrastRatio(c.deep, "#ffffff").toFixed(2)}`);
    assert.ok(contrastRatio(c.deep, c.soft) >= 4.5, `${c.id}: deep vs soft ${contrastRatio(c.deep, c.soft).toFixed(2)}`);
  }
});

test("los ids de la paleta son únicos y el color por defecto existe", () => {
  const ids = PALETTE.map(c => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(isColorId(DEFAULT_BRAND_COLOR));
});

test("colorFor respeta el color elegido y reparte uno automático si no hay", () => {
  assert.equal(colorFor("rosa", 0), "rosa");
  assert.equal(colorFor(null, 0), "celeste");
  assert.equal(colorFor(undefined, 1), "violeta");
  assert.equal(colorFor("inventado", 2), "menta");
  assert.equal(colorFor(null, 10), "celeste");
});

test("isColorId rechaza valores que no están en la paleta", () => {
  assert.equal(isColorId("menta"), true);
  assert.equal(isColorId("#ff0000"), false);
  assert.equal(isColorId(""), false);
  assert.equal(isColorId(null), false);
});

test("paletteColor cae en celeste con un id desconocido", () => {
  assert.equal(paletteColor("nada").id, "celeste");
  assert.equal(paletteColor(null).id, "celeste");
});

test("brandVars y toneVars entregan las variables CSS del color", () => {
  const brand = { ...brandVars("menta") };
  assert.equal(brand["--brand"], "#7fdcb2");
  assert.equal(brand["--accent-ink"], "#12704a");
  const tone = { ...toneVars("ambar") };
  assert.equal(tone["--tone-b"], "#ffcc5c");
  assert.equal(tone["--tone-ink"], INK);
});

test("la tarjeta oscura de la página de reservas toma el color del negocio y su texto se lee", () => {
  const nights = new Set();
  for (const c of PALETTE) {
    const night = brandVars(c.id)["--night"];
    assert.match(night, /^#[0-9a-f]{6}$/);
    nights.add(night);
    assert.ok(contrastRatio(night, "#ffffff") >= 7, `${c.id}: blanco sobre ${night}`);
    assert.ok(contrastRatio(night, "#b9c8e2") >= 4.5, `${c.id}: texto suave sobre ${night}`);
    assert.ok(contrastRatio(night, c.base) >= 4.5, `${c.id}: título del horario sobre ${night}`);
  }
  assert.equal(nights.size, PALETTE.length);
});
