"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PHONE, PhoneModel } from "./phone-model";

// Inicio de la prueba editorial: un celular flotando detrás del titular, con
// una imagen fija de la reserva en la pantalla.
//
// Entrada: el celular sube de espaldas, gira hasta quedar de frente y se
// enciende la pantalla. Después flota suave y sigue un poco al mouse.
//
// Para que no se trabe: la escena se compila y dibuja quieta unos fotogramas
// antes de arrancar (ahí es donde el navegador prepara los sombreadores), y si
// un fotograma se demora la animación va más lenta en vez de saltar.

/** Tiempos de la entrada, en segundos desde que la escena está lista. */
const INTRO = {
  rise: { start: 0, dur: 1.3 },
  turn: { start: 0.1, dur: 1.4 },
  screen: { start: 1.5, dur: 0.5 },
};
const INTRO_END = INTRO.screen.start + INTRO.screen.dur;
const WARMUP_FRAMES = 3; // fotogramas quietos antes de la entrada
const MAX_STEP = 1 / 30; // la entrada nunca avanza más de esto por fotograma
const RISE_FROM = 6.5; // desde cuánto más abajo sube
const FOV = 26;
const VIEW_H = 7.6; // alto visible en unidades: el celular ocupa ~60 %
const LOOK_Y = 0.32; // mira un poco arriba del celular: así queda más abajo, lejos de la barra
const VIEW_W = PHONE.w * 2.2; // ancho mínimo visible: en pantallas angostas el celular ocupa ~45 % del ancho
const FLOAT = { amp: 0.06, speed: 0.9 };

type Props = { active: boolean; still: boolean; mobile: boolean; lite: boolean; onReady: () => void };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const progress = (t: number, { start, dur }: { start: number; dur: number }) => clamp01((t - start) / dur);
const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

function Rig({ still, mobile, onReady }: Omit<Props, "active" | "lite">) {
  const tilt = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const screen = useRef<THREE.MeshBasicMaterial>(null);
  const pointer = useRef(new THREE.Vector2());
  // Tiempo propio de la entrada (el reloj de R3F se reinicia al pausar el render).
  const elapsed = useRef(0);
  const idle = useRef(0);
  const frames = useRef(0);
  const [landed, setLanded] = useState(still);
  const { camera, size, setFrameloop, gl, scene } = useThree();

  useEffect(() => {
    const aspect = size.width / size.height;
    const span = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.position.set(0, LOOK_Y, Math.max(VIEW_H / span, VIEW_W / (span * aspect)));
    camera.lookAt(0, LOOK_Y, 0);
  }, [camera, size]);

  // Compila los sombreadores de una vez, antes del primer fotograma animado.
  useEffect(() => {
    gl.compile(scene, camera);
  }, [gl, scene, camera]);

  useEffect(() => {
    if (still || mobile) return;
    const onMove = (e: PointerEvent) => pointer.current.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still, mobile]);

  // En el celular no hay mouse ni flotación: tras la entrada basta con dibujar a demanda.
  useEffect(() => {
    if (landed && mobile) setFrameloop("demand");
  }, [landed, mobile, setFrameloop]);

  useFrame((_, delta) => {
    frames.current += 1;
    if (frames.current === (still ? 1 : WARMUP_FRAMES)) onReady();
    const warming = frames.current <= WARMUP_FRAMES && !still;
    const step = warming ? 0 : Math.min(delta, MAX_STEP);
    elapsed.current = still ? INTRO_END : Math.min(INTRO_END + 1, elapsed.current + step);
    const t = elapsed.current;
    const done = t >= INTRO_END;
    if (done && !still) idle.current += Math.min(delta, 0.5);
    if (!landed && done) setLanded(true);

    // Entrada
    const riseP = easeOutCubic(progress(t, INTRO.rise));
    const turnP = easeInOutCubic(progress(t, INTRO.turn));
    const screenP = turnP < 1 ? 0 : progress(t, INTRO.screen);
    const p = phone.current;
    if (p) {
      p.position.y = -(1 - riseP) * RISE_FROM + Math.sin(idle.current * FLOAT.speed) * FLOAT.amp;
      p.rotation.y = (1 - turnP) * Math.PI;
      p.rotation.z = (1 - turnP) * 0.22;
    }
    // La pantalla se enciende de negro a la imagen.
    if (screen.current) screen.current.color.setScalar(screenP);

    // Giro suave con el mouse (después de la entrada)
    const g = tilt.current;
    if (g) {
      const k = 1 - Math.exp(-Math.min(delta, 0.1) * 3);
      const follow = done ? 1 : 0;
      g.rotation.y += (pointer.current.x * 0.32 * follow - g.rotation.y) * k;
      g.rotation.x += (pointer.current.y * 0.14 * follow - g.rotation.x) * k;
    }
  });

  return (
    <group ref={tilt}>
      <group ref={phone} position-y={-RISE_FROM}>
        <PhoneModel screenRef={screen} />
      </group>
    </group>
  );
}

export default function PhoneScene({ active, still, mobile, lite, onReady }: Props) {
  return (
    <Canvas
      dpr={lite ? 1 : [1, 1.5]}
      frameloop={active && !still ? "always" : "demand"}
      camera={{ fov: FOV, near: 0.1, far: 100, position: [0, 0, 14] }}
      gl={{ antialias: !lite, alpha: true, powerPreference: lite ? "default" : "high-performance" }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[-4, 6, 8]} intensity={2.2} />
      <directionalLight position={[5, -2, 4]} intensity={0.8} color="#cfe6ff" />
      {/* Reflejos del marco y del vidrio: luces de estudio procedurales */}
      <Environment resolution={lite ? 32 : 64}>
        <Lightformer intensity={2.4} position={[0, 4, 6]} scale={[10, 3, 1]} />
        <Lightformer intensity={1.4} position={[-6, 0, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={1.2} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#9fdcff" />
      </Environment>
      <Rig still={still} mobile={mobile} onReady={onReady} />
    </Canvas>
  );
}
