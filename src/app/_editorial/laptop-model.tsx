"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";

// Portátil estilo «gris espacial» construido solo con geometría: base con
// teclado en relieve (una sola malla instanciada), panel táctil, altavoces,
// bisagra; tapa con marco fino, cámara, logo atrás y una luz que la pantalla
// proyecta sobre el teclado. El origen es el centro de la base.

export const BASE = { w: 4, h: 0.12, d: 2.7 };
export const LID = { w: 4, h: 2.62, d: 0.07 };
export const DISPLAY = { w: 3.86, h: 2.44 };
export const LID_OPEN = -0.16;
export const LID_CLOSED = Math.PI / 2 - 0.035;

const TOP = BASE.h / 2;
const KEY = { h: 0.018, gap: 0.035, unit: 0.2 };
const KEYBOARD_BACK = -BASE.d / 2 + 0.28; // borde de atrás del bloque de teclas

/** Filas del teclado: anchos de tecla en «unidades» (1 = tecla normal). */
const ROWS: { keys: number[]; depth: number }[] = [
  { keys: Array(14).fill(1), depth: 0.55 }, // funciones, más bajas
  { keys: [...Array(13).fill(1), 1.5], depth: 1 },
  { keys: [1.5, ...Array(13).fill(1)], depth: 1 },
  { keys: [1.8, ...Array(11).fill(1), 1.75], depth: 1 },
  { keys: [2.3, ...Array(10).fill(1), 2.3], depth: 1 },
  { keys: [1, 1, 1, 1.25, 5.1, 1.25, 1, 1, 1], depth: 1 },
];

type KeyBox = { x: number; z: number; w: number; d: number };

/** Posición y tamaño de cada tecla, con cada fila centrada y del mismo ancho total. */
function layoutKeys(): KeyBox[] {
  const rowWidth = 14 * KEY.unit + 13 * KEY.gap;
  const boxes: KeyBox[] = [];
  let z = KEYBOARD_BACK;
  for (const row of ROWS) {
    const depth = KEY.unit * row.depth;
    const units = row.keys.reduce((a, b) => a + b, 0);
    const free = rowWidth - (row.keys.length - 1) * KEY.gap;
    let x = -rowWidth / 2;
    for (const u of row.keys) {
      const w = (free * u) / units;
      boxes.push({ x: x + w / 2, z: z + depth / 2, w, d: depth });
      x += w + KEY.gap;
    }
    z += depth + KEY.gap;
  }
  return boxes;
}

function Keyboard({ material }: { material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const keys = useMemo(() => layoutKeys(), []);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, KEY.h, 1), []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    keys.forEach((k, i) => {
      m.compose(new THREE.Vector3(k.x, TOP + KEY.h / 2 - 0.004, k.z), new THREE.Quaternion(), new THREE.Vector3(k.w, 1, k.d));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [keys]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <instancedMesh ref={ref} args={[geometry, material, keys.length]} castShadow receiveShadow />;
}

/** Agujeritos de los altavoces a ambos lados del teclado. */
function Speakers({ material }: { material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const holes = useMemo(() => {
    const list: [number, number][] = [];
    const xEdge = (14 * KEY.unit + 13 * KEY.gap) / 2 + 0.17;
    for (const side of [-1, 1]) {
      for (let r = 0; r < 26; r++) for (let c = 0; c < 3; c++) {
        list.push([side * (xEdge + c * 0.04), KEYBOARD_BACK + 0.04 + r * 0.05]);
      }
    }
    return list;
  }, []);
  const geometry = useMemo(() => new THREE.CylinderGeometry(0.008, 0.008, 0.004, 6), []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    holes.forEach(([x, z], i) => {
      m.makeTranslation(x, TOP + 0.001, z);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [holes]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <instancedMesh ref={ref} args={[geometry, material, holes.length]} />;
}

type ModelProps = {
  lidRef: RefObject<THREE.Group | null>;
  glowRef: RefObject<THREE.SpotLight | null>;
  children?: ReactNode;
};

export function LaptopModel({ lidRef, glowRef, children }: ModelProps) {
  const mats = useMemo(() => ({
    aluminium: new THREE.MeshStandardMaterial({ color: "#2f3033", metalness: 0.78, roughness: 0.3 }),
    hinge: new THREE.MeshStandardMaterial({ color: "#232427", metalness: 0.8, roughness: 0.35 }),
    well: new THREE.MeshStandardMaterial({ color: "#1b1c1f", metalness: 0.4, roughness: 0.55 }),
    key: new THREE.MeshStandardMaterial({ color: "#141416", metalness: 0.1, roughness: 0.55 }),
    pad: new THREE.MeshStandardMaterial({ color: "#34353a", metalness: 0.6, roughness: 0.35 }),
    hole: new THREE.MeshStandardMaterial({ color: "#0a0a0b", roughness: 0.8 }),
    bezel: new THREE.MeshStandardMaterial({ color: "#08080a", metalness: 0.1, roughness: 0.25 }),
    display: new THREE.MeshStandardMaterial({ color: "#050506", metalness: 0.1, roughness: 0.2 }),
    lens: new THREE.MeshStandardMaterial({ color: "#2a3140", metalness: 0.5, roughness: 0.15 }),
    logo: new THREE.MeshStandardMaterial({ color: "#4a4c52", metalness: 0.95, roughness: 0.12 }),
  }), []);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  // La luz de la pantalla apunta al teclado.
  const target = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    if (glowRef.current) glowRef.current.target = target;
  }, [glowRef, target]);

  const kbWidth = 14 * KEY.unit + 13 * KEY.gap;
  return (
    <group>
      {/* Base */}
      <RoundedBox args={[BASE.w, BASE.h, BASE.d]} radius={0.05} smoothness={4} material={mats.aluminium} castShadow receiveShadow />
      {/* Rebaje del teclado y teclas en relieve */}
      <mesh position={[0, TOP + 0.0005, KEYBOARD_BACK + 0.62]} rotation-x={-Math.PI / 2} material={mats.well}>
        <planeGeometry args={[kbWidth + 0.08, 1.36]} />
      </mesh>
      <Keyboard material={mats.key} />
      <Speakers material={mats.hole} />
      {/* Panel táctil */}
      <RoundedBox args={[1.45, 0.006, 0.86]} radius={0.003} smoothness={2} position={[0, TOP - 0.001, BASE.d / 2 - 0.6]} material={mats.pad} receiveShadow />
      {/* Bisagra */}
      <mesh position={[0, TOP - 0.01, -BASE.d / 2 + 0.04]} rotation-z={Math.PI / 2} material={mats.hinge} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 3.4, 24]} />
      </mesh>
      <primitive object={target} position={[0, 0, 0.3]} />

      {/* Tapa, girada desde la bisagra */}
      <group ref={lidRef} position={[0, TOP, -BASE.d / 2 + 0.04]} rotation-x={LID_OPEN}>
        <RoundedBox args={[LID.w, LID.h, LID.d]} radius={0.05} smoothness={4} position={[0, LID.h / 2, 0]} material={mats.aluminium} castShadow />
        <mesh position={[0, LID.h / 2, LID.d / 2 + 0.002]} material={mats.bezel}>
          <planeGeometry args={[LID.w - 0.06, LID.h - 0.06]} />
        </mesh>
        <mesh position={[0, LID.h / 2, LID.d / 2 + 0.004]} material={mats.display}>
          <planeGeometry args={[DISPLAY.w, DISPLAY.h]} />
        </mesh>
        {/* Cámara en el marco de arriba */}
        <mesh position={[0, LID.h / 2 + DISPLAY.h / 2 + 0.045, LID.d / 2 + 0.005]} material={mats.lens}>
          <circleGeometry args={[0.018, 20]} />
        </mesh>
        {/* Logo en la cara de atrás */}
        <mesh position={[0, LID.h / 2, -LID.d / 2 - 0.002]} rotation-y={Math.PI} material={mats.logo}>
          <circleGeometry args={[0.18, 40]} />
        </mesh>
        {/* Luz de la pantalla sobre el teclado (la entrada la enciende) */}
        <spotLight ref={glowRef} position={[0, LID.h * 0.25, 0.5]} color="#cfe9ff" angle={0.9} penumbra={1} distance={4} intensity={0} />
        {children}
      </group>
    </group>
  );
}
