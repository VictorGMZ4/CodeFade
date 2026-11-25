"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { BASE, DISPLAY, LID, LID_CLOSED, LID_OPEN, LaptopModel } from "./laptop-model";
import { buildGrainTexture, buildRockGeometry } from "./rock-geometry";
import type { Quad } from "./screen-quad";

// Sección «Al servicio de tu negocio»: un portátil sobre una roca esculpida,
// junto al título. Todo se construye en código (sin modelos descargados).
// La pantalla es HTML real (la reserva de ejemplo): cada fotograma se
// proyectan sus cuatro esquinas y se entregan con onQuad, junto con el brillo
// de la pantalla (0 apagada → 1 encendida), para que laptop-layer.tsx la
// deforme encima con perspectiva.
//
// Entrada (ensamblaje): sube la roca, baja el portátil cerrado y se posa, se
// abre la tapa y se enciende la pantalla. Arranca al llegar a la sección.

const ROCK = { w: 5.1, h: 3.2, d: 3.5 };
const ROCK_Y = -BASE.h / 2 - ROCK.h / 2 + 0.02;

/** Tiempos de la entrada, en segundos desde que la escena está lista. */
const INTRO = {
  rock: { start: 0, dur: 1.1 },
  drop: { start: 0.65, dur: 0.85 },
  lid: { start: 1.45, dur: 0.95 },
  screen: { start: 2.15, dur: 0.55 },
};
const INTRO_END = INTRO.screen.start + INTRO.screen.dur;
const ROCK_RISE = 4.6; // desde cuánto más abajo sube la roca
const DROP_FROM = 3.4; // desde cuánto más arriba baja el portátil
const GLOW_MAX = 2.6; // luz de la pantalla sobre el teclado, encendida
const SHADOW_SCALE: [number, number] = [5.4, 3.6]; // constante: drei recrea la sombra si cambia la referencia

/** lite: celular lento o con ahorro de datos (sin sombras proyectadas y menos resolución). */
type Props = { active: boolean; still: boolean; mobile: boolean; lite: boolean; onQuad: (quad: Quad, power: number) => void; onReady: () => void };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const progress = (t: number, { start, dur }: { start: number; dur: number }) => clamp01((t - start) / dur);
const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
/** Se posa con un pequeño rebote. */
const easeOutBack = (p: number) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;

function Rock({ rockRef }: { rockRef: React.RefObject<THREE.Mesh | null> }) {
  const geometry = useMemo(() => buildRockGeometry(ROCK), []);
  const grain = useMemo(() => buildGrainTexture(), []);
  useEffect(() => () => { geometry.dispose(); grain.dispose(); }, [geometry, grain]);
  return (
    <mesh ref={rockRef} geometry={geometry} position={[0, ROCK_Y, -0.2]} receiveShadow castShadow>
      <meshStandardMaterial vertexColors roughness={0.93} metalness={0} flatShading bumpMap={grain} bumpScale={1.4} />
    </mesh>
  );
}

const CORNERS = [
  [-DISPLAY.w / 2, DISPLAY.h / 2], [DISPLAY.w / 2, DISPLAY.h / 2],
  [DISPLAY.w / 2, -DISPLAY.h / 2], [-DISPLAY.w / 2, -DISPLAY.h / 2],
].map(([x, y]) => new THREE.Vector3(x, LID.h / 2 + y, LID.d / 2 + 0.008));

/** Marcador dentro de la tapa: su matriz sirve para proyectar las esquinas de la pantalla. */
function ScreenAnchor({ anchorRef }: { anchorRef: React.RefObject<THREE.Group | null> }) {
  return <group ref={anchorRef} />;
}

/** Encuadre, entrada y giro suave con el mouse. */
function Rig({ still, mobile, lite, onQuad, onReady }: Omit<Props, "active">) {
  const drawn = useRef(false);
  const tilt = useRef<THREE.Group>(null);
  const laptop = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const glow = useRef<THREE.SpotLight>(null);
  const rock = useRef<THREE.Mesh>(null);
  const anchor = useRef<THREE.Group>(null);
  const pointer = useRef(new THREE.Vector2());
  // Tiempo propio de la entrada (el reloj de R3F se reinicia al pausar el render).
  const elapsed = useRef(0);
  const [landed, setLanded] = useState(still);
  const corner = useMemo(() => new THREE.Vector3(), []);
  const quad = useMemo(() => new Array<number>(8).fill(0) as Quad, []);
  const { camera, size, setFrameloop } = useThree();

  useEffect(() => {
    const aspect = size.width / size.height;
    const fit = Math.max(1, 1.45 / aspect);
    camera.position.set(0, 2.2, 9.8 * fit);
    camera.lookAt(0, 0.7, 0);
  }, [camera, size]);

  useEffect(() => {
    if (still || mobile) return;
    const onMove = (e: PointerEvent) => pointer.current.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still, mobile]);

  // En el celular no hay giro con el mouse: tras la entrada basta con dibujar a demanda.
  useEffect(() => {
    if (landed && mobile) setFrameloop("demand");
  }, [landed, mobile, setFrameloop]);

  // Prioridad -1: corre antes que la sombra de contacto (que así ve la pose final).
  useFrame((_, delta) => {
    // Primer fotograma dibujado: la silueta de carga ya puede irse.
    if (!drawn.current) { drawn.current = true; onReady(); }
    elapsed.current = still ? INTRO_END : Math.min(INTRO_END + 1, elapsed.current + Math.min(delta, 0.5));
    const t = elapsed.current;

    // Entrada
    const rockP = easeOutCubic(progress(t, INTRO.rock));
    const dropP = progress(t, INTRO.drop);
    const lidP = easeInOutCubic(progress(t, INTRO.lid));
    const screenP = progress(t, INTRO.screen);
    if (rock.current) rock.current.position.y = ROCK_Y - (1 - rockP) * ROCK_RISE;
    if (laptop.current) {
      laptop.current.visible = dropP > 0;
      laptop.current.position.y = (1 - easeOutBack(dropP)) * DROP_FROM;
      laptop.current.rotation.y = (1 - easeOutCubic(dropP)) * 0.5;
    }
    if (lid.current) lid.current.rotation.x = THREE.MathUtils.lerp(LID_CLOSED, LID_OPEN, lidP);
    if (glow.current) glow.current.intensity = GLOW_MAX * screenP;
    if (!landed && t >= INTRO_END) setLanded(true);

    // Giro suave con el mouse (después de la entrada)
    const g = tilt.current;
    if (g) {
      const k = 1 - Math.exp(-delta * 3);
      const follow = t > INTRO_END ? 1 : 0;
      g.rotation.y += (pointer.current.x * 0.22 * follow - 0.12 - g.rotation.y) * k;
      g.rotation.x += (pointer.current.y * 0.05 * follow - g.rotation.x) * k;
    }

    // Esquinas de la pantalla para el HTML
    const a = anchor.current;
    if (!a) return;
    a.updateWorldMatrix(true, false);
    CORNERS.forEach((c, i) => {
      corner.copy(c).applyMatrix4(a.matrixWorld).project(camera);
      quad[i * 2] = ((corner.x + 1) / 2) * size.width;
      quad[i * 2 + 1] = ((1 - corner.y) / 2) * size.height;
    });
    onQuad(quad, lidP < 1 ? 0 : screenP);
  }, -1);

  return (
    <group ref={tilt} rotation-y={-0.12}>
      <group ref={laptop} visible={false}>
        <LaptopModel lidRef={lid} glowRef={glow}>
          <ScreenAnchor anchorRef={anchor} />
        </LaptopModel>
      </group>
      <Rock rockRef={rock} />
      {/* Sombra suave del portátil sobre la roca: se calcula una vez, ya posado
          (portátil y roca giran juntos, así que la sombra no cambia). */}
      {landed && <ContactShadows position={[0, -BASE.h / 2 + 0.03, -0.1]} scale={SHADOW_SCALE} opacity={0.55} blur={2.2} far={1.2} resolution={lite ? 256 : 512} frames={1} />}
    </group>
  );
}

export default function LaptopScene({ active, still, mobile, lite, onQuad, onReady }: Props) {
  return (
    <Canvas
      shadows={!lite}
      dpr={lite ? 1 : mobile ? [1, 1.5] : [1, 2]}
      frameloop={active && !still ? "always" : "demand"}
      camera={{ fov: 26, near: 0.1, far: 100, position: [0, 2.4, 11.8] }}
      gl={{ antialias: !lite, alpha: true, powerPreference: lite ? "default" : "high-performance" }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[-4.5, 9, 6]}
        intensity={2.6}
        castShadow={!lite}
        shadow-mapSize={mobile ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight position={[6, 3, -4]} intensity={0.9} color="#dfe8ff" />
      {/* Reflejos del aluminio sin descargar mapas: luces de estudio procedurales */}
      <Environment resolution={lite ? 64 : 128}>
        <Lightformer intensity={2.2} position={[0, 5, 6]} scale={[10, 4, 1]} />
        <Lightformer intensity={1.2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer intensity={0.8} position={[6, 1, -2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#cfe6ff" />
      </Environment>
      <Rig still={still} mobile={mobile} lite={lite} onQuad={onQuad} onReady={onReady} />
    </Canvas>
  );
}
