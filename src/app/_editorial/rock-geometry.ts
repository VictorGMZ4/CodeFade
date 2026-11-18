import * as THREE from "three";
import { SimplexNoise } from "three/examples/jsm/math/SimplexNoise.js";

// Roca esculpida en código: un bloque con caras talladas (ruido «ridged», como
// golpes de cincel), bultos grandes, el borde de arriba biselado y la cara de
// arriba casi plana para apoyar el portátil. Lleva color por vértice (vetas
// más claras y más oscuras) y una textura de grano fino para el relieve.

export type RockSize = { w: number; h: number; d: number };

const SEED = 7;

/** Ruido «ridged»: crestas marcadas, como piedra tallada. */
function ridged(noise: SimplexNoise, x: number, y: number, z: number) {
  return 1 - Math.abs(noise.noise3d(x, y, z));
}

/** Generador pseudoaleatorio con semilla (la roca sale igual en cada carga). */
function seeded(seed: number) {
  let s = seed;
  return { random: () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646 };
}

export function buildRockGeometry(size: RockSize) {
  const geo = new THREE.BoxGeometry(size.w, size.h, size.d, 96, 64, 72);
  const noise = new SimplexNoise(seeded(SEED));
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const out = new THREE.Vector3();
  const top = size.h / 2;
  const base = new THREE.Color("#3d3b38");
  const light = new THREE.Color("#5a5752");
  const dark = new THREE.Color("#22211f");
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Dirección hacia afuera en el plano horizontal (los lados se tallan; arriba casi no).
    out.set(v.x / (size.w / 2), 0, v.z / (size.d / 2));
    const side = Math.max(Math.abs(out.x), Math.abs(out.z));
    out.normalize();
    const nearTop = 1 - THREE.MathUtils.smoothstep(top - v.y, 0, 0.35); // 1 en la cara de arriba
    const sideWeight = THREE.MathUtils.smoothstep(side, 0.82, 1);

    const lumps = noise.noise3d(v.x * 0.35, v.y * 0.35, v.z * 0.35) * 0.28;
    const chisel = (ridged(noise, v.x * 0.9, v.y * 1.4, v.z * 0.9) - 0.6) * 0.22;
    const grain = noise.noise3d(v.x * 4.5, v.y * 4.5, v.z * 4.5) * 0.03;
    const carve = (lumps + chisel + grain) * sideWeight * (1 - nearTop * 0.85);
    v.addScaledVector(out, carve);

    // Bisel del borde de arriba: los vértices cerca del canto bajan un poco.
    v.y -= nearTop * sideWeight * 0.12;
    // La cara de arriba apenas ondula.
    if (v.y > top - 0.05) v.y += noise.noise3d(v.x * 0.7, 3, v.z * 0.7) * 0.025;

    pos.setXYZ(i, v.x, v.y, v.z);

    // Vetas: claro en las crestas, oscuro en los huecos.
    const vein = noise.noise3d(v.x * 0.8 + 11, v.y * 2.2, v.z * 0.8);
    c.copy(base).lerp(vein > 0 ? light : dark, Math.min(1, Math.abs(vein) * 0.8 + chisel * 1.5));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Textura de grano fino (ruido) para el relieve de la piedra. */
export function buildGrainTexture(px = 256) {
  const noise = new SimplexNoise(seeded(SEED + 1));
  const data = new Uint8Array(px * px * 4);
  for (let y = 0; y < px; y++) {
    for (let x = 0; x < px; x++) {
      const n = noise.noise(x * 0.08, y * 0.08) * 0.6 + noise.noise(x * 0.3, y * 0.3) * 0.4;
      const value = Math.round((n * 0.5 + 0.5) * 255);
      data.set([value, value, value, 255], (y * px + x) * 4);
    }
  }
  const texture = new THREE.DataTexture(data, px, px);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.needsUpdate = true;
  return texture;
}
