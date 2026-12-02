"use client";

import { useRef } from "react";

import {
  EASE_OUT,
  ensureGsap,
  MOTION_OK,
  SplitText,
  useIsomorphicLayoutEffect,
} from "@/src/features/landing/motion/gsap";

// El mismo gesto para todos los titulares: suben como algo que sale del agua.
// `data-rise` marca el titular y `data-depth="n"` los planos que avanzan a otra velocidad.
export function useSectionMotion<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const gsap = ensureGsap();
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        const splits = gsap.utils.toArray<HTMLElement>("[data-rise]", root).map((node) => {
          const split = SplitText.create(node, { type: "lines", mask: "lines", linesClass: "pb-[0.1em]" });
          gsap.from(split.lines, {
            yPercent: 110,
            duration: 1.2,
            ease: EASE_OUT,
            stagger: 0.09,
            scrollTrigger: { trigger: node, start: "top 85%", once: true },
          });
          return split;
        });
        gsap.utils.toArray<HTMLElement>("[data-drop]", root).forEach((node) => {
          gsap.fromTo(
            node,
            { clipPath: "circle(0% at 50% 50%)" },
            { clipPath: "circle(100% at 50% 50%)", duration: 1.6, ease: "power3.inOut", clearProps: "clipPath", scrollTrigger: { trigger: node, start: "top 80%", once: true } },
          );
        });
        gsap.utils.toArray<HTMLElement>("[data-depth]", root).forEach((node) => {
          const depth = Number(node.dataset.depth) || 1;
          gsap.fromTo(
            node,
            { y: 40 * depth },
            { y: -40 * depth, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.6 } },
          );
        });
        return () => splits.forEach((split) => split.revert());
      },
      root,
    );
    return () => mm.revert();
  }, []);

  return ref;
}
