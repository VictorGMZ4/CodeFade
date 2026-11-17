"use client";

import { useEffect, useRef } from "react";
import "./tunnel-page.css";

// Fondo de la portada: un túnel visto desde dentro. La cámara avanza por él
// con el scroll (los anillos vienen hacia ti y pasan a los lados) y las
// estelas de luz corren por las paredes. Al llegar al cierre, el túnel se
// abre y se sale al espacio. Es decorativo (aria-hidden) y va detrás de todo.
// Con movimiento reducido se dibuja quieto.

const RING_GAP = 320; // distancia entre anillos (unidades del mundo)
const RADIUS = 520; // radio del túnel
const RINGS = 26; // anillos visibles hacia el fondo
const SPOKES = 24; // líneas a lo largo de las paredes
const NEAR = 60; // lo que está más cerca que esto no se dibuja
const SPEED = 1.25; // unidades del mundo por píxel de scroll
const STREAK_SPEED = 0.9; // estelas: unidades por milisegundo
const MAX_DPR = 2;
// Entrada al vórtice: mientras el inicio sale de pantalla (y un poco más)
const ENTRY_SPAN = 1.6; // en alturas del inicio
const ENTRY_BOOST = 2600; // avance extra de la cámara al cruzar la entrada
const SWIRL = 2.6; // giro máximo de las paredes de punta a punta (radianes)
const WARP = 4; // cuánto se alargan y aceleran las estelas
const SPIN = 0.00003; // giro lento y constante del túnel (radianes por ms)

type Frame = {
  w: number; h: number; camZ: number; open: number;
  /** Recorrido de las estelas (crece con el tiempo, más rápido en warp). */
  travel: number;
  /** Giro del túnel: constante lento + remolino de la entrada. */
  spin: number;
  /** Remolino de la entrada: cuánto se tuercen las paredes con la profundidad. */
  swirl: number;
  /** Velocidad warp de la entrada (0 → 1). */
  warp: number;
};

/** Centro del túnel a cada profundidad: curvas suaves para que no sea un tubo recto. */
function bend(z: number) {
  return { x: Math.sin(z * 0.00055) * 260, y: Math.sin(z * 0.0004 + 1.3) * 150 };
}

function project(f: Frame, focal: number, z: number, angle: number, radius: number) {
  const dz = z - f.camZ;
  const c = bend(z);
  const cam = bend(f.camZ);
  const k = focal / dz;
  // En espiral: cuanto más al fondo, más gira la pared (remolino).
  const a = angle + f.spin + f.swirl * (dz / (RING_GAP * RINGS));
  return {
    x: f.w / 2 + (c.x - cam.x + Math.cos(a) * radius) * k,
    y: f.h / 2 + (c.y - cam.y + Math.sin(a) * radius) * k,
    dz,
  };
}

/** Niebla: lejos se apaga, muy cerca también (para que no destelle al pasar). */
function fog(dz: number, far: number) {
  const away = Math.max(0, 1 - dz / far) ** 1.4;
  const near = Math.min(1, (dz - NEAR) / 260);
  return Math.max(0, away * near);
}

function draw(ctx: CanvasRenderingContext2D, f: Frame) {
  const { w, h } = f;
  const focal = Math.min(w, h) * 0.85;
  const radius = RADIUS * (1 + f.open * 2.2);
  const far = RING_GAP * RINGS;
  const fade = 1 - f.open * 0.75;
  ctx.clearRect(0, 0, w, h);

  // Luz al fondo del túnel
  const end = project(f, focal, f.camZ + far, 0, 0);
  const glow = ctx.createRadialGradient(end.x, end.y, 0, end.x, end.y, Math.max(w, h) * 0.55);
  glow.addColorStop(0, `rgba(111, 208, 255, ${0.22 * fade})`);
  glow.addColorStop(0.35, `rgba(31, 91, 216, ${0.14 * fade})`);
  glow.addColorStop(1, "rgba(4, 10, 24, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const first = Math.floor(f.camZ / RING_GAP) + 1;
  ctx.lineWidth = 1;

  // Anillos
  for (let i = 0; i < RINGS; i++) {
    const z = (first + i) * RING_GAP;
    const p = project(f, focal, z, 0, 0);
    const a = fog(p.dz, far) * fade;
    if (a <= 0.01) continue;
    const r = (radius * focal) / p.dz;
    ctx.strokeStyle = `rgba(155, 224, 255, ${0.7 * a})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Paredes: líneas que unen el mismo ángulo de cada anillo
  for (let s = 0; s < SPOKES; s++) {
    const angle = (s / SPOKES) * Math.PI * 2;
    for (let i = 0; i < RINGS - 1; i++) {
      const z = (first + i) * RING_GAP;
      const a1 = project(f, focal, z, angle, radius);
      const a2 = project(f, focal, z + RING_GAP, angle, radius);
      const a = fog(a1.dz, far) * fade;
      if (a <= 0.01) continue;
      ctx.strokeStyle = `rgba(220, 234, 254, ${0.34 * a})`;
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y);
      ctx.lineTo(a2.x, a2.y);
      ctx.stroke();
    }
  }

  // Estelas de luz que corren por las paredes hacia ti
  ctx.lineWidth = 1.6 + f.warp;
  const run = f.travel;
  const streak = 90 * (1 + f.warp * WARP);
  for (let s = 0; s < SPOKES; s++) {
    const angle = (s / SPOKES) * Math.PI * 2;
    const offset = ((s * 7919) % 997) / 997; // desfase fijo por línea
    const span = far / 4;
    // Cada estela se acerca con el tiempo y vuelve a salir del fondo.
    const along = (((span * offset - run) % span) + span) % span;
    for (let j = 0; j < 4; j++) {
      const z = f.camZ + NEAR + span * j + along;
      const p1 = project(f, focal, z, angle, radius);
      const p2 = project(f, focal, z + streak, angle, radius);
      const a = fog(p1.dz, far) * fade;
      if (a <= 0.01) continue;
      ctx.strokeStyle = `rgba(155, 224, 255, ${Math.min(1, (0.85 + f.warp * 0.3) * a)})`;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }
}

export function TunnelBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = document.querySelector<HTMLElement>(".lp-end");
    const hero = document.querySelector<HTMLElement>(".lp-cosmos");
    let w = 0;
    let h = 0;
    let frame = 0;
    let travel = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = (time: number) => {
      const y = window.scrollY;
      const endTop = end ? end.getBoundingClientRect().top : Infinity;
      const open = Math.min(1, Math.max(0, 1 - endTop / h));
      // Entrada: 0 → 1 mientras se baja del inicio; el efecto crece y luego se calma.
      const entry = Math.min(1, y / ((hero?.offsetHeight || h) * ENTRY_SPAN));
      const bump = Math.sin(Math.PI * entry);
      const eased = entry * entry * (3 - 2 * entry);
      const dt = last ? Math.min(64, time - last) : 0;
      last = time;
      travel += dt * STREAK_SPEED * (1 + bump * WARP);
      draw(ctx, {
        w, h, open,
        camZ: y * SPEED + ENTRY_BOOST * eased,
        travel,
        spin: time * SPIN + SWIRL * 0.6 * eased,
        swirl: SWIRL * bump,
        warp: bump,
      });
    };
    const drawStill = () => draw(ctx, { w, h, open: 0, camZ: 0, travel: 0, spin: 0, swirl: 0, warp: 0 });
    const loop = (time: number) => {
      render(time);
      frame = requestAnimationFrame(loop);
    };
    const redraw = () => { resize(); drawStill(); };

    resize();
    if (still) {
      drawStill();
      window.addEventListener("resize", redraw);
    } else {
      frame = requestAnimationFrame(loop);
      window.addEventListener("resize", resize);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", redraw);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="lp-tunnel-canvas" aria-hidden="true" />;
}
