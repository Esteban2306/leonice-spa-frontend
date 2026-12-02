import { useEffect, type RefObject } from "react";

const EASE = 0.14;

/**
 * Una lámpara que sigue el puntero y, en pantallas táctiles, baja con el scroll.
 * Solo escribe transform y opacity (no repinta ni recalcula estilos en cadena) y
 * mide las posiciones una vez por cambio de tamaño, no en cada cuadro.
 */
export function useLamp(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lamp = root.querySelector<HTMLElement>(".hp-lamp");
    // En móvil la lámpara está oculta (performance.css): no se escucha el scroll para nada.
    if (!lamp || getComputedStyle(lamp).display === "none") return;
    const touch = window.matchMedia("(hover: none)").matches;
    let width = 0;
    let height = 0;
    const target = { x: 0, y: 0 };
    const light = { x: 0, y: 0 };
    let frame = 0;

    const rest = () => ({ x: width / 2, y: height * 0.24 });

    const measure = () => {
      const origin = root.getBoundingClientRect();
      width = origin.width;
      height = origin.height;
    };

    const paint = () => {
      light.x += (target.x - light.x) * EASE;
      light.y += (target.y - light.y) * EASE;
      lamp.style.transform = `translate3d(${light.x.toFixed(1)}px, ${light.y.toFixed(1)}px, 0)`;
      const settled = Math.abs(target.x - light.x) < 0.5 && Math.abs(target.y - light.y) < 0.5;
      frame = settled ? 0 : requestAnimationFrame(paint);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const follow = (event: PointerEvent) => {
      // Con transform nada invalida el layout, así que esta lectura es barata.
      const origin = root.getBoundingClientRect();
      target.x = event.clientX - origin.left;
      target.y = event.clientY - origin.top;
      wake();
    };
    const park = () => {
      Object.assign(target, rest());
      wake();
    };
    // Sin puntero, la luz baja del titular a los accesos a medida que se desplaza.
    const descend = () => {
      if (window.scrollY > height) return;
      const progress = Math.max(0, Math.min(1, window.scrollY / (height * 0.45)));
      target.x = width / 2;
      target.y = rest().y + progress * height * 0.56;
      wake();
    };

    const aim = () => (touch ? descend() : park());
    const resized = new ResizeObserver(() => {
      measure();
      aim();
    });
    measure();
    Object.assign(light, rest());
    resized.observe(root);
    // Las posiciones definitivas llegan cuando termina la entrada del contenido.
    const settle = window.setTimeout(() => {
      measure();
      aim();
    }, 1600);

    if (touch) window.addEventListener("scroll", descend, { passive: true });
    else {
      root.addEventListener("pointermove", follow, { passive: true });
      root.addEventListener("pointerleave", park);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      resized.disconnect();
      window.removeEventListener("scroll", descend);
      root.removeEventListener("pointermove", follow);
      root.removeEventListener("pointerleave", park);
    };
  }, [rootRef]);
}
