import { useEffect, type RefObject } from "react";

/**
 * Un foco de brillo en el cabello queda justo bajo el puntero (o el dedo). Sin puntero recorre solo,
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

    // El mismo punto donde room.css dibuja el foco, según el recorte.
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)");

    const paint = () => {
      frame = 0;
      // La toma entera, no la sección: así el foco cae donde está el puntero.
      const box = beam.parentElement!.getBoundingClientRect();
      const x = ((point.x - box.left) / box.width - (portrait.matches ? 0.62 : 0.68)) * 100;
      const y = ((point.y - box.top) / box.height - 0.42) * 100;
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
