import { useEffect, type RefObject } from "react";

/**
 * El brillo del cabello sigue al puntero (o al dedo). Sin puntero encima recorre solo,
 * al ritmo de la luz del hero (room.css). Solo escribe translate en dos elementos.
 */
export function useShine(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    const beam = root?.querySelector<HTMLElement>("[data-shine]");
    const still = root?.querySelector<HTMLElement>("[data-shine-still]");
    if (!root || !beam || !still || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let point = { x: 0, y: 0 };

    const paint = () => {
      frame = 0;
      const box = root.getBoundingClientRect();
      // Toda la sección manda: el puntero sobre el titular también mueve la luz.
      const x = ((point.x - box.left) / box.width - 0.5) * 34;
      const y = ((point.y - box.top) / box.height - 0.5) * 70;
      root.dataset.shine = "";
      beam.style.translate = `${x.toFixed(2)}% ${y.toFixed(2)}%`;
      still.style.translate = `${(-x).toFixed(2)}% ${(-y).toFixed(2)}%`;
    };
    const follow = (event: PointerEvent) => {
      point = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const release = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      delete root.dataset.shine;
      beam.style.translate = "";
      still.style.translate = "";
    };

    root.addEventListener("pointermove", follow, { passive: true });
    root.addEventListener("pointerleave", release);
    root.addEventListener("pointercancel", release);
    return () => {
      release();
      root.removeEventListener("pointermove", follow);
      root.removeEventListener("pointerleave", release);
      root.removeEventListener("pointercancel", release);
    };
  }, [rootRef]);
}
