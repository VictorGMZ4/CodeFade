"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";

// Celular de marco negro y esquinas muy redondeadas, construido solo con
// geometría: cuerpo extruido con bisel, pantalla negra brillante (encima va el
// HTML), botones laterales y módulo de cámaras atrás (se ve en la entrada,
// cuando el celular gira). El origen es el centro del celular.

export const PHONE = { w: 2.2, h: 4.55, d: 0.2, r: 0.36 };
/** La pantalla: marco negro fino alrededor, como la referencia. */
export const DISPLAY = { w: 2.04, h: 4.39, r: 0.27 };
const BEVEL = 0.035;
const FRONT = PHONE.d / 2;
const BACK = -PHONE.d / 2;

/** Rectángulo de esquinas redondeadas centrado en el origen. */
function roundedRect(w: number, h: number, r: number) {
  const x = -w / 2, y = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function buildBody() {
  const shape = roundedRect(PHONE.w - BEVEL * 2, PHONE.h - BEVEL * 2, PHONE.r - BEVEL);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: PHONE.d - BEVEL * 2,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 5,
    curveSegments: 32,
  });
  geo.center();
  return geo;
}

/** Botones de los costados: encendido a la derecha, volumen a la izquierda. */
const BUTTONS: { x: number; y: number; h: number }[] = [
  { x: PHONE.w / 2 + 0.004, y: 0.95, h: 0.52 },
  { x: -PHONE.w / 2 - 0.004, y: 1.28, h: 0.36 },
  { x: -PHONE.w / 2 - 0.004, y: 0.8, h: 0.36 },
];
const LENSES: [number, number][] = [[-0.17, 0.17], [-0.17, -0.17], [0.17, 0.17]];
const CAMERA_AT = { x: -PHONE.w / 2 + 0.52, y: PHONE.h / 2 - 0.52 };

export function PhoneModel({ children }: { children?: ReactNode }) {
  const mats = useMemo(() => ({
    body: new THREE.MeshStandardMaterial({ color: "#121215", metalness: 0.75, roughness: 0.3 }),
    display: new THREE.MeshStandardMaterial({ color: "#020203", metalness: 0.3, roughness: 0.06 }),
    module: new THREE.MeshStandardMaterial({ color: "#1a1b1f", metalness: 0.6, roughness: 0.22 }),
    lens: new THREE.MeshStandardMaterial({ color: "#0b1020", metalness: 0.4, roughness: 0.08 }),
    logo: new THREE.MeshStandardMaterial({ color: "#2c2d33", metalness: 0.95, roughness: 0.15 }),
  }), []);
  const geos = useMemo(() => ({
    body: buildBody(),
    display: new THREE.ShapeGeometry(roundedRect(DISPLAY.w, DISPLAY.h, DISPLAY.r), 32),
  }), []);
  useEffect(() => () => {
    Object.values(mats).forEach((m) => m.dispose());
    Object.values(geos).forEach((g) => g.dispose());
  }, [mats, geos]);

  return (
    <group>
      <mesh geometry={geos.body} material={mats.body} />
      <mesh geometry={geos.display} material={mats.display} position={[0, 0, FRONT + 0.002]} />
      {BUTTONS.map((b) => (
        <RoundedBox key={`${b.x}-${b.y}`} args={[0.04, b.h, 0.08]} radius={0.015} smoothness={3} position={[b.x, b.y, 0]} material={mats.body} />
      ))}
      {/* Atrás: módulo de cámaras y logo */}
      <group position={[-CAMERA_AT.x, CAMERA_AT.y, BACK]} rotation-y={Math.PI}>
        <RoundedBox args={[0.78, 0.78, 0.05]} radius={0.02} smoothness={3} position={[0, 0, 0.02]} material={mats.module} />
        {LENSES.map(([x, y]) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0.05]} rotation-x={Math.PI / 2} material={mats.lens}>
            <cylinderGeometry args={[0.12, 0.12, 0.04, 32]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0.2, BACK - 0.002]} rotation-y={Math.PI} material={mats.logo}>
        <circleGeometry args={[0.24, 40]} />
      </mesh>
      {children}
    </group>
  );
}
