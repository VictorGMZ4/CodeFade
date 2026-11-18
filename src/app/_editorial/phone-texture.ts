import * as THREE from "three";

// La pantalla del celular es una imagen fija (más liviana que deformar HTML
// en cada fotograma). Mientras no exista la imagen definitiva, se dibuja un
// respaldo en un lienzo para que la pantalla nunca quede vacía.

/** Imagen de la pantalla (vertical, proporción 390 × 839). */
export const PHONE_SCREEN_URL = "/editorial/pantalla-celular.png";
const W = 780; // 2× de 390 px, nítida en pantallas de alta densidad
const H = 1678;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Respaldo: una reserva de ejemplo dibujada en código. */
function placeholderTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0d1324");
    bg.addColorStop(1, "#070a14");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#eef3fb";
    ctx.font = "600 30px system-ui, sans-serif";
    ctx.fillText("9:41", 60, 70);
    ctx.fillStyle = "#6fd0ff";
    roundRect(ctx, 60, 160, 84, 84, 22);
    ctx.fill();
    ctx.fillStyle = "#eef3fb";
    ctx.font = "600 40px system-ui, sans-serif";
    ctx.fillText("Barbería El Bigote", 168, 214);
    ctx.font = "400 30px system-ui, sans-serif";
    ctx.fillStyle = "#8e98ad";
    ctx.fillText("Elige el servicio", 60, 330);
    const rows = [["Corte clásico", "$ 25.000"], ["Corte + barba", "$ 40.000"], ["Arreglo de barba", "$ 18.000"]];
    rows.forEach(([name, price], i) => {
      const y = 370 + i * 130;
      ctx.fillStyle = i === 1 ? "#6fd0ff" : "rgba(238, 243, 251, 0.07)";
      roundRect(ctx, 60, y, W - 120, 104, 26);
      ctx.fill();
      ctx.fillStyle = i === 1 ? "#070a14" : "#eef3fb";
      ctx.font = "500 34px system-ui, sans-serif";
      ctx.fillText(name, 96, y + 64);
      ctx.fillText(price, W - 96 - ctx.measureText(price).width, y + 64);
    });
    ctx.fillStyle = "#6fd0ff";
    roundRect(ctx, 60, H - 220, W - 120, 110, 55);
    ctx.fill();
    ctx.fillStyle = "#070a14";
    ctx.font = "600 34px system-ui, sans-serif";
    ctx.fillText("Reservar", W / 2 - ctx.measureText("Reservar").width / 2, H - 152);
  }
  return new THREE.CanvasTexture(canvas);
}

function prepare(texture: THREE.Texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Entrega primero el respaldo y, si la imagen definitiva existe, la cambia al
 * cargar. Devuelve una función para liberar las texturas.
 */
export function loadScreenTexture(onTexture: (texture: THREE.Texture) => void) {
  const fallback = prepare(placeholderTexture());
  let image: THREE.Texture | null = null;
  let disposed = false;
  onTexture(fallback);
  new THREE.TextureLoader().load(
    PHONE_SCREEN_URL,
    (loaded) => {
      if (disposed) { loaded.dispose(); return; }
      image = prepare(loaded);
      onTexture(image);
    },
    undefined,
    // Sin imagen todavía: se queda el respaldo (no es un error).
    () => undefined,
  );
  return () => {
    disposed = true;
    fallback.dispose();
    image?.dispose();
  };
}
