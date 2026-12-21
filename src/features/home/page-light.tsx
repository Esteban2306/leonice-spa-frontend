"use client";

import { useEffect, useRef } from "react";

import { nearness } from "./nearness";

import "./page-light.css";

const TARGETS = [
  "main :is(h1, h2, h3, h4, p, blockquote, figcaption, dt, dd, summary)",
  "main li:not(:has(article, ul, div, button))",
  "main :is(a, button):not(.th-bead, .tf-pick, .rt-bottle > a, .rt-nav button)",
  "main [data-product-card]",
  "main :is(.tf-frame, .th-photo, .th-name, .hp-shell)",
  "footer :is(h2, p, li, a, img)",
].join(",");

/** Cada cuánto se vuelve a buscar qué hay en la página (los carruseles cambian). */
const RESCAN_MS = 700;

/**
 * La luz del puntero en toda la página. Acompaña al cursor y lo que queda cerca la refleja:
 * los textos con un halo tibio y las piezas con un filo. No cambia colores ni posiciones.
 * Solo con mouse y sin «reducir movimiento».
 */
export function PageLight() {
  const lampRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lamp = lampRef.current;
    if (!lamp || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    let x = 0;
    let y = 0;
    let frame = 0;
    let targets: { node: HTMLElement; kind: "text" | "surface" }[] = [];
    let scannedAt = -RESCAN_MS;
    let inside = false;
    const lit = new Map<HTMLElement, number>();
    const kinds = new WeakMap<HTMLElement, "text" | "surface">();

    // Las piezas redondeadas (botones, tarjetas, fotos) reciben filo; lo demás, halo.
    const kindOf = (node: HTMLElement) => {
      let kind = kinds.get(node);
      if (!kind) {
        const text = node.matches("h1, h2, h3, h4, p, li, blockquote, figcaption, dt, dd, .th-name");
        kind = !text && parseFloat(getComputedStyle(node).borderTopLeftRadius) >= 8 ? "surface" : "text";
        kinds.set(node, kind);
      }
      return kind;
    };

    const set = (node: HTMLElement, kind: "text" | "surface", value: number) => {
      if ((lit.get(node) ?? 0) === value) return;
      if (value) {
        lit.set(node, value);
        node.dataset.lit = kind;
        node.style.setProperty("--near", String(value));
      } else {
        lit.delete(node);
        delete node.dataset.lit;
        node.style.removeProperty("--near");
      }
    };

    const clear = () => {
      inside = false;
      cancelAnimationFrame(frame);
      frame = 0;
      lamp.style.opacity = "0";
      lit.forEach((_, node) => set(node, "text", 0));
    };

    const paint = (time: number) => {
      frame = 0;
      if (time - scannedAt >= RESCAN_MS) {
        targets = [...document.querySelectorAll<HTMLElement>(TARGETS)].map((node) => ({ node, kind: kindOf(node) }));
        scannedAt = time;
      }
      // Primero todas las lecturas y después las escrituras, para no recalcular en cadena.
      const next = targets.map(({ node }) => {
        const box = node.getBoundingClientRect();
        if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return 0;
        return nearness(x, y, box);
      });
      // Hero, procedimientos y transformaciones ya tienen su propia lámpara: ahí no se suma otra.
      const section = document.elementFromPoint(x, y)?.closest("section");
      lamp.style.opacity = section?.querySelector(".hp-lamp") ? "0" : "1";
      lamp.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      targets.forEach(({ node, kind }, index) => set(node, kind, next[index]));
    };
    const wake = () => {
      if (inside && !frame) frame = requestAnimationFrame(paint);
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      inside = true;
      x = event.clientX;
      y = event.clientY;
      wake();
    };

    document.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", clear);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      clear();
      document.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", clear);
      window.removeEventListener("scroll", wake);
    };
  }, []);

  return <div ref={lampRef} aria-hidden="true" className="pl-lamp" />;
}
