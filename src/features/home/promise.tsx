"use client";

import { promiseContent } from "@/src/features/landing/content/landing-content";
import {
  ensureGsap,
  MOTION_OK,
  SplitText,
  useIsomorphicLayoutEffect,
} from "@/src/features/landing/motion/gsap";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { useSectionMotion } from "./use-section-motion";

const PLEDGE = "No hay fórmulas genéricas, solo un plan que nace de lo que tu cabello necesita hoy.";

export function HomePromise() {
  const rootRef = useSectionMotion<HTMLElement>();

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const gsap = ensureGsap();
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        const pledge = root.querySelector<HTMLElement>("[data-pledge]");
        if (!pledge) return;
        const split = SplitText.create(pledge, { type: "words" });
        // La luz recorre la frase palabra por palabra.
        gsap.fromTo(
          split.words,
          { opacity: 0.28 },
          { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: pledge, start: "top 82%", end: "bottom 48%", scrub: 0.4 } },
        );
        return () => split.revert();
      },
      root,
    );
    return () => mm.revert();
  }, [rootRef]);

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.promise}
      tabIndex={-1}
      aria-labelledby="home-promise-title"
      className="relative bg-[#0B2C1A] py-24 text-center text-[#FDF8F1] outline-none sm:py-40"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div data-depth="4" className="absolute left-1/2 top-[6rem] size-[38rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(224_188_135/0.2),transparent)]" />
      </div>
      <div data-scene className="relative mx-auto max-w-[1000px] px-5 sm:px-8">
        <h2 id="home-promise-title" className="font-heading text-3xl text-[#E0BC87] sm:text-4xl">
          {promiseContent.title}
        </h2>
        <p data-pledge className="mt-10 font-heading text-[clamp(2.4rem,5.6vw,5.2rem)] leading-[1.12] text-balance">
          {PLEDGE}
        </p>
        <p className="mx-auto mt-10 max-w-[48ch] text-lg leading-relaxed text-[#F2EBDB]/85">
          Un espacio privado y cálido donde el tiempo se detiene y solo importa tu bienestar.
        </p>
      </div>
    </section>
  );
}
