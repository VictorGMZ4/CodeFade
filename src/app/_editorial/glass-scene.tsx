"use client";

import { Environment, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { drawStageText, type Box, type StageText } from "./glass-text";

// Esferas de vidrio sobre el texto de una sección. Cámara ortográfica en
// píxeles: el plano de fondo es la textura con el texto (glass-text.ts) y las
// esferas, con material de transmisión, lo refractan con bordes de arcoíris.

export type GlassPreset = "hero" | "manifesto" | "end";
/** lite: celular lento o con ahorro de datos (menos muestras, resolución y detalle). */
type Props = { stage: GlassPreset; host: HTMLElement; active: boolean; still: boolean; mobile: boolean; lite: boolean };
type Ball = { x: number; y: number; r: number };
type Layout = { width: number; height: number; text: Box };

const PLANE_Z = -600;
/** El titular del inicio termina de subir (animación CSS) antes de copiarlo. */
const HERO_SETTLE_MS = 1300;
/** Espacio libre sobre la esfera grande del cierre (la barra flotante tapa la parte de arriba). */
const END_TOP_MARGIN = 96;
/** Fondo de la página: lo que se ve a través del vidrio donde no hay texto. */
const PAGE = new THREE.Color("#eef6fc");

/** Une las cajas de todos los bloques de texto en una sola. */
function union(boxes: Box[], width: number, height: number): Box {
  if (boxes.length === 0) return { x: width * 0.2, y: height * 0.4, w: width * 0.6, h: height * 0.2 };
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.w));
  const bottom = Math.max(...boxes.map((b) => b.y + b.h));
  return { x, y, w: right - x, h: bottom - y };
}

/** Pasa coordenadas de la página (x a la derecha, y hacia abajo) al mundo 3D centrado. */
const toWorld = (layout: Layout, x: number, y: number) => [x - layout.width / 2, layout.height / 2 - y] as const;

/** Posición de cada esfera en el instante t (segundos) según la sección. */
function place(stage: GlassPreset, layout: Layout, t: number, scroll: number, pointer: THREE.Vector2): Ball[] {
  const { width, text } = layout;
  if (stage === "hero") {
    const r = Math.min(text.h * 0.42, width * (width < 720 ? 0.17 : 0.1));
    const cx = text.x + text.w / 2 + pointer.x * width * 0.03;
    const cy = text.y + text.h * 0.3 - pointer.y * r * 0.2;
    const intro = Math.min(1, t / 1.8); // entran desde la derecha
    const enter = (1 - (1 - intro) ** 3) * 1;
    return [-1, 0, 1].map((i) => ({
      x: cx + i * r * 1.55 + Math.sin(t * 0.35 + i * 1.7) * r * 0.22 + (1 - enter) * width * 0.6,
      y: cy + Math.sin(t * 0.6 + i) * r * 0.08,
      r,
    }));
  }
  if (stage === "manifesto") {
    const r = Math.max(text.h * 0.42, width * 0.08);
    return [{
      x: text.x + text.w * (1.05 - scroll * 1.1),
      y: text.y + text.h * (0.3 + Math.sin(scroll * Math.PI) * 0.25),
      r,
    }];
  }
  // Cierre: más pequeñas y con margen arriba para que la barra no las corte.
  const big = Math.min(width * (width < 720 ? 0.2 : 0.12), text.h * 0.42);
  const small = big * 0.62;
  const bigY = Math.max(text.y + big * 0.35, big * 1.12 + END_TOP_MARGIN);
  return [
    { x: text.x + text.w * 0.18 + Math.sin(t * 0.3) * big * 0.12, y: bigY + Math.sin(t * 0.5) * big * 0.08, r: big },
    { x: text.x + text.w * 0.8 + Math.sin(t * 0.4 + 2) * small * 0.2, y: text.y + text.h * 0.45 + Math.cos(t * 0.45) * small * 0.15, r: small },
  ];
}

function Spheres({ stage, layout, host, still, mobile, lite }: { stage: GlassPreset; layout: Layout; host: HTMLElement; still: boolean; mobile: boolean; lite: boolean }) {
  const segments = lite ? 32 : mobile ? 48 : 96;
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const pointer = useRef(new THREE.Vector2());
  const smooth = useRef(new THREE.Vector2());
  const count = stage === "hero" ? 3 : stage === "end" ? 2 : 1;

  useEffect(() => {
    if (still) return;
    const onMove = (e: PointerEvent) => pointer.current.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still]);

  useFrame(({ clock }) => {
    smooth.current.lerp(pointer.current, 0.05);
    const rect = host.getBoundingClientRect();
    const scroll = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
    const balls = place(stage, layout, still ? 4 : clock.elapsedTime, scroll, smooth.current);
    balls.forEach((b, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      const [x, y] = toWorld(layout, b.x, b.y);
      mesh.position.set(x, y, 0);
      mesh.scale.setScalar(b.r);
    });
  });

  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }}>
          <sphereGeometry args={[1, segments, segments]} />
          <MeshTransmissionMaterial
            samples={lite ? 3 : mobile ? 6 : 12}
            resolution={lite ? 256 : mobile ? 512 : 1024}
            transmission={1}
            roughness={0}
            thickness={0.75}
            ior={1.3}
            chromaticAberration={0.08}
            anisotropicBlur={0}
            distortion={0}
            temporalDistortion={0}
            backside={!mobile && !lite}
            backsideThickness={0.6}
            clearcoat={1}
            clearcoatRoughness={0}
            background={PAGE}
            color="#e6f7ff"
          />
        </mesh>
      ))}
    </>
  );
}

function TextPlane({ text, layout }: { text: StageText; layout: Layout }) {
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(text.canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [text]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, 0, PLANE_Z]}>
      <planeGeometry args={[layout.width, layout.height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

export default function GlassScene({ stage, host, active, still, mobile, lite }: Props) {
  const [text, setText] = useState<StageText | null>(null);
  const [ready, setReady] = useState(false);

  // Copia el texto de la sección (y lo vuelve a copiar si cambia de tamaño).
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const capture = () => {
      drawStageText(host, lite ? 1 : mobile ? 1.5 : 2)
        .then((result) => { if (!cancelled) setText(result); })
        .catch((error: unknown) => console.error("[editorial] No se pudo copiar el texto al vidrio", error));
    };
    const wait = stage === "hero" ? Math.max(0, HERO_SETTLE_MS - performance.now()) : 0;
    timer = window.setTimeout(capture, wait);
    let first = true;
    const observer = new ResizeObserver(() => {
      if (first) { first = false; return; }
      window.clearTimeout(timer);
      timer = window.setTimeout(capture, 200);
    });
    observer.observe(host);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [host, stage, mobile, lite]);

  // Con el vidrio listo, el texto HTML queda transparente (sigue para lectores de pantalla).
  useEffect(() => {
    if (!ready) return;
    host.setAttribute("data-glass-ready", "");
    return () => host.removeAttribute("data-glass-ready");
  }, [ready, host]);

  if (!text) return null;
  const layout: Layout = { width: text.width, height: text.height, text: union(text.boxes, text.width, text.height) };

  return (
    <div className="ed-glass" data-ready={ready || undefined} aria-hidden="true">
      <Canvas
        orthographic
        dpr={lite ? 1 : mobile ? [1, 1.5] : [1, 2]}
        frameloop={active && !still ? "always" : "demand"}
        camera={{ position: [0, 0, 1000], near: 1, far: 3000, zoom: 1 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => { gl.setClearColor("#eef6fc"); requestAnimationFrame(() => setReady(true)); }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[400, 700, 900]} intensity={2.2} />
        {/* Reflejos del vidrio: luces celestes y blancas que dibujan el borde de cada esfera. */}
        <Environment resolution={64} frames={1}>
          <Lightformer intensity={2.4} color="#ffffff" position={[0, 5, 5]} scale={[8, 3, 1]} />
          <Lightformer intensity={3} color="#6fd0ff" position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 8, 1]} />
          <Lightformer intensity={2} color="#6fd0ff" position={[6, -2, 2]} rotation-y={-Math.PI / 2} scale={[8, 8, 1]} />
          <Lightformer intensity={1.2} color="#3b5bd6" position={[0, -6, 2]} rotation-x={-Math.PI / 2} scale={[10, 4, 1]} />
        </Environment>
        <TextPlane text={text} layout={layout} />
        <Spheres stage={stage} layout={layout} host={host} still={still} mobile={mobile} lite={lite} />
      </Canvas>
    </div>
  );
}
