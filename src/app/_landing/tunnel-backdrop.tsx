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

type Frame = { w: number; h: number; camZ: number; time: number; open: number };

/** Centro del túnel a cada profundidad: curvas suaves para que no sea un tubo recto. */
function bend(z: number) {
  return { x: Math.sin(z * 0.00055) * 260, y: Math.sin(z * 0.0004 + 1.3) * 150 };
}

function project(f: Frame, focal: number, z: number, angle: number, radius: number) {
  const dz = z - f.camZ;
  const c = bend(z);
  const cam = bend(f.camZ);
  const k = focal / dz;
  return {
    x: f.w / 2 + (c.x - cam.x + Math.cos(angle) * radius) * k,
    y: f.h / 2 + (c.y - cam.y + Math.sin(angle) * radius) * k,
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
  ctx.lineWidth = 1.6;
  const run = f.time * STREAK_SPEED;
  for (let s = 0; s < SPOKES; s++) {
    const angle = (s / SPOKES) * Math.PI * 2;
    const offset = ((s * 7919) % 997) / 997; // desfase fijo por línea
    const span = far / 4;
    // Cada estela se acerca con el tiempo y vuelve a salir del fondo.
    const along = (((span * offset - run) % span) + span) % span;
    for (let j = 0; j < 4; j++) {
      const z = f.camZ + NEAR + span * j + along;
      const p1 = project(f, focal, z, angle, radius);
      const p2 = project(f, focal, z + 90, angle, radius);
      const a = fog(p1.dz, far) * fade;
      if (a <= 0.01) continue;
      ctx.strokeStyle = `rgba(155, 224, 255, ${0.85 * a})`;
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
    let w = 0;
    let h = 0;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = (time: number) => {
      const endTop = end ? end.getBoundingClientRect().top : Infinity;
      const open = Math.min(1, Math.max(0, 1 - endTop / h));
      draw(ctx, { w, h, camZ: still ? 0 : window.scrollY * SPEED, time: still ? 0 : time, open: still ? 0 : open });
    };
    const loop = (time: number) => {
      render(time);
      frame = requestAnimationFrame(loop);
    };
    const redraw = () => { resize(); render(0); };

    resize();
    if (still) {
      render(0);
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
