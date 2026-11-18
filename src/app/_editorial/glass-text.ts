// Dibuja en un lienzo 2D el texto marcado de una sección ([data-glass-line] y
// [data-glass-text]) en la misma posición, fuente y tamaño que en la página.
// Ese lienzo es la textura que las esferas de vidrio refractan.

export const PAPER = "#070a14";
export const INK = "#eaf1fb";
const MAX_TEXTURE = 4096;

export type Box = { x: number; y: number; w: number; h: number };
export type StageText = { canvas: HTMLCanvasElement; width: number; height: number; boxes: Box[] };

function relativeBox(rect: DOMRect, origin: DOMRect): Box {
  return { x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height };
}

function fontOf(style: CSSStyleDeclaration) {
  return `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
}

/** Dibuja palabra por palabra donde el navegador las colocó (respeta saltos, sangría y espaciado). */
function drawElement(ctx: CanvasRenderingContext2D, el: Element, origin: DOMRect) {
  const style = getComputedStyle(el);
  const upper = style.textTransform === "uppercase";
  ctx.font = fontOf(style);
  ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (const match of text.matchAll(/\S+/g)) {
      const start = match.index ?? 0;
      range.setStart(node, start);
      range.setEnd(node, start + match[0].length);
      const box = relativeBox(range.getBoundingClientRect(), origin);
      if (box.w === 0) continue;
      const word = upper ? match[0].toLocaleUpperCase("es") : match[0];
      const m = ctx.measureText(word);
      const ascent = m.fontBoundingBoxAscent;
      const descent = m.fontBoundingBoxDescent;
      ctx.fillText(word, box.x, box.y + (box.h - (ascent + descent)) / 2 + ascent);
    }
  }
}

/** Crea la textura del texto de la sección y devuelve también las cajas de cada bloque. */
export async function drawStageText(stage: HTMLElement, maxDpr: number): Promise<StageText> {
  const elements = [...stage.querySelectorAll("[data-glass-line], [data-glass-text]")];
  await Promise.all(elements.map((el) => document.fonts.load(fontOf(getComputedStyle(el)))));
  const origin = stage.getBoundingClientRect();
  const width = Math.max(1, Math.round(origin.width));
  const height = Math.max(1, Math.round(origin.height));
  const dpr = Math.min(maxDpr, MAX_TEXTURE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Sin contexto 2D para la textura del vidrio");
  ctx.scale(dpr, dpr);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = INK;
  ctx.textBaseline = "alphabetic";
  for (const el of elements) drawElement(ctx, el, origin);
  const boxes = elements.map((el) => relativeBox(el.getBoundingClientRect(), origin));
  return { canvas, width, height, boxes };
}
