"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type GalleryItem = {
  n: string;
  title: string;
  size: "lg" | "md" | "sm";
  align: "top" | "middle" | "bottom";
  content: ReactNode;
};

export function DragGallery({ items }: { items: GalleryItem[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const reducedMotion = useRef(false);
  const drag = useRef<{ id: number; x: number; time: number; velocity: number } | null>(null);

  function stopInertia() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      reducedMotion.current = media.matches;
      if (media.matches) stopInertia();
    };
    const cancelDrag = () => {
      stopInertia();
      const element = viewport.current;
      const current = drag.current;
      drag.current = null;
      if (element) {
        delete element.dataset.dragging;
        if (current && element.hasPointerCapture(current.id)) element.releasePointerCapture(current.id);
      }
    };
    syncMotion();
    media.addEventListener("change", syncMotion);
    window.addEventListener("blur", cancelDrag);
    return () => {
      cancelDrag();
      media.removeEventListener("change", syncMotion);
      window.removeEventListener("blur", cancelDrag);
    };
  }, []);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    stopInertia();
    // El tacto conserva el desplazamiento nativo, incluso en equipos híbridos.
    if (event.pointerType !== "mouse" || event.button !== 0 || !event.isPrimary) return;
    if (event.target instanceof Element && event.target.closest("a, button, input, select, textarea, summary")) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging = "true";
    drag.current = { id: event.pointerId, x: event.clientX, time: event.timeStamp, velocity: 0 };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const element = event.currentTarget;
    const before = element.scrollLeft;
    element.scrollLeft += current.x - event.clientX;
    const elapsed = Math.max(1, event.timeStamp - current.time);
    current.velocity = Math.max(-3, Math.min(3, (element.scrollLeft - before) / elapsed));
    current.x = event.clientX;
    current.time = event.timeStamp;
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const element = event.currentTarget;
    drag.current = null;
    delete element.dataset.dragging;
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    if (event.type !== "pointerup" || reducedMotion.current || event.timeStamp - current.time > 80) return;

    let velocity = current.velocity;
    let previous = performance.now();
    // Fricción ajustada al tiempo entre fotogramas, no a la tasa de refresco.
    const coast = (now: number) => {
      const elapsed = Math.min(now - previous, 32);
      previous = now;
      const before = element.scrollLeft;
      element.scrollLeft += velocity * elapsed;
      velocity *= Math.pow(0.92, elapsed / 16.67);
      if (Math.abs(velocity) < 0.02 || Math.abs(element.scrollLeft - before) < 0.1) {
        frame.current = null;
        return;
      }
      frame.current = requestAnimationFrame(coast);
    };
    if (Math.abs(velocity) >= 0.02) frame.current = requestAnimationFrame(coast);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    stopInertia();
    event.currentTarget.scrollBy({
      left: (event.key === "ArrowRight" ? 1 : -1) * event.currentTarget.clientWidth * 0.75,
      behavior: reducedMotion.current ? "instant" : "smooth",
    });
  }

  return (
    <div
      ref={viewport}
      className="ed-gallery"
      role="region"
      aria-label="Galería de la app"
      tabIndex={0}
      data-lenis-prevent
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      onKeyDown={onKeyDown}
      onWheel={stopInertia}
    >
      <div className="ed-gallery-track">
        <span className="ed-gallery-drag" aria-hidden="true">DRAG <span>↔</span></span>
        {items.map((item) => (
          <figure className={`ed-gallery-item ed-gallery-item--${item.size}`} key={item.n}>
            <div className={`ed-gallery-stage ed-gallery-stage--${item.align}`}>
              <div className="ed-gallery-card">{item.content}</div>
            </div>
            <figcaption className="ed-gallery-caption">
              <span>{item.n}</span><span>{item.title}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default DragGallery;
