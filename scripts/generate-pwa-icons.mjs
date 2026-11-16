// Genera los íconos de la app instalable (PWA) en public/icons/.
// Uso: node scripts/generate-pwa-icons.mjs
// Dibuja la marca (calendario con check celeste sobre azul noche) con el
// mismo motor de imágenes de Next (next/og), sin dependencias nuevas.
import { mkdir, writeFile } from "node:fs/promises";
import { ImageResponse } from "next/og.js";
import React from "react";

const h = React.createElement;
const INK = "#0b1b3a";
const INK_2 = "#14306a";
const VOLT = "#6fd0ff";

// Calendario con check, en un lienzo de 24×24 escalado al tamaño pedido.
function glyph(size, color = VOLT, check = "#ffffff") {
  const stroke = { fill: "none", stroke: color, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" };
  return h("svg", { width: size, height: size, viewBox: "0 0 24 24" },
    h("rect", { x: 3.5, y: 5, width: 17, height: 15.5, rx: 3.2, ...stroke }),
    h("path", { d: "M3.5 10h17M8 3v4M16 3v4", ...stroke }),
    h("path", { d: "M8.6 15.2l2.3 2.3 4.6-4.6", ...stroke, stroke: check }),
  );
}

// Insignia de las notificaciones (barra de estado de Android): solo el
// dibujo en blanco sobre fondo transparente; el sistema la usa como silueta.
function badge(size) {
  return new ImageResponse(
    h("div", { style: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" } },
      glyph(Math.round(size * 0.9), "#ffffff", "#ffffff")),
    { width: size, height: size },
  );
}

// `maskable`: fondo a sangre y dibujo dentro de la zona segura (≈60 %).
// Normal: esquinas redondeadas y dibujo más grande.
function icon(size, { maskable = false } = {}) {
  const radius = maskable ? 0 : Math.round(size * 0.22);
  const glyphSize = Math.round(size * (maskable ? 0.5 : 0.62));
  return new ImageResponse(
    h("div", {
      style: {
        width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
        background: `linear-gradient(160deg, ${INK_2} 0%, ${INK} 60%)`, borderRadius: radius,
      },
    }, glyph(glyphSize)),
    { width: size, height: size },
  );
}

const files = [
  ["icon-192.png", icon(192)],
  ["icon-512.png", icon(512)],
  ["icon-maskable-512.png", icon(512, { maskable: true })],
  ["apple-touch-icon.png", icon(180, { maskable: true })],
  ["badge-96.png", badge(96)],
];

await mkdir("public/icons", { recursive: true });
for (const [name, response] of files) {
  await writeFile(`public/icons/${name}`, Buffer.from(await response.arrayBuffer()));
  console.log("ok", name);
}
