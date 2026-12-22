"use client";

import { useRef } from "react";

import { promiseContent } from "@/src/features/landing/content/landing-content";
import { ensureGsap, MOTION_OK, SplitText, useIsomorphicLayoutEffect } from "@/src/features/landing/motion/gsap";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";

const PLEDGE = "No hay fórmulas genéricas, solo un plan que nace de lo que tu cabello necesita hoy.";

// Sobre verde o sobre piedra clara, según qué sección la preceda. `glow` es el color con el que
// llega cada letra antes de asentarse en `ink`.
const TONES = {
  forest: { section: "bg-[#0B2C1A] text-[#FDF8F1]", title: "text-[#E0BC87]", text: "text-[#F2EBDB]/85", ink: "#FDF8F1", glow: "#E0BC87" },
  stone: { section: "bg-[#EDE3D0] text-[#062112]", title: "text-[#0B2C1A]", text: "text-[#062112]/80", ink: "#062112", glow: "#C08F3F" },
} as const;

/**
 * La promesa se escribe con el scroll: las letras llegan una a una como luz dorada y se asientan
 * en tinta; al terminar, un filo se abre desde el centro. Sin movimiento se lee completa.
 */
export function HomePromise({ tone }: { tone: keyof typeof TONES }) {
  const colors = TONES[tone];
  const rootRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const gsap = ensureGsap();
    const mm = gsap.matchMedia();
    mm.add(
      // En pantallas muy bajas no cabe en el escenario fijo: se queda quieta.
      `${MOTION_OK} and (min-height: 36rem)`,
      () => {
        const pledge = root.querySelector<HTMLElement>("[data-pledge]");
        if (!pledge) return;
        root.dataset.motion = "";
        const split = SplitText.create(pledge, { type: "words,chars", aria: "none" });
        const find = gsap.utils.selector(root);
        gsap
          .timeline({
            defaults: { ease: "none" },
            // Empieza mientras la sección llega, para que nunca se vea vacía.
            scrollTrigger: { trigger: root, start: "top 35%", end: "bottom bottom", scrub: 0.9 },
          })
          .fromTo(
            split.chars,
            { opacity: 0, yPercent: 38, color: colors.glow },
            { opacity: 1, yPercent: 0, duration: 1.1, ease: "power3.out", stagger: 0.075 },
            0,
          )
          // La tinta llega un poco después que la letra: el frente queda encendido.
          .to(split.chars, { color: colors.ink, duration: 1.4, ease: "power1.inOut", stagger: 0.075 }, 0.9)
          .fromTo(find("[data-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "power2.inOut" }, ">-0.6")
          .fromTo(find("[data-lead]"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.4, ease: "power2.out" }, "<0.4")
          .to({}, { duration: 1.2 });
        return () => {
          split.revert();
          delete root.dataset.motion;
        };
      },
      root,
    );
    return () => mm.revert();
  }, [colors]);

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.promise}
      tabIndex={-1}
      aria-labelledby="home-promise-title"
      className={`group relative text-center outline-none data-motion:h-[210svh] ${colors.section}`}
    >
      <div className="relative flex flex-col justify-center overflow-clip py-(--section-air) group-data-motion:sticky group-data-motion:top-0 group-data-motion:h-lvh group-data-motion:py-0">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* La piedra del hero, apenas: los bordes quedan lisos para que la unión no se note. */}
          {tone === "stone" && (
            <div className="absolute inset-0 bg-[url(/hero/marmol.webp)] bg-cover bg-center opacity-[0.14] [mask-image:linear-gradient(transparent,#000_28%,#000_72%,transparent)]" />
          )}
          <div className="absolute left-1/2 top-1/2 size-[44rem] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(224_188_135/0.22),transparent)]" />
        </div>
        <div className="relative mx-auto max-w-[1000px] px-5 sm:px-8">
          <h2 id="home-promise-title" className={`font-heading text-2xl sm:text-3xl ${colors.title}`}>
            {promiseContent.title}
          </h2>
          <p className="sr-only">{PLEDGE}</p>
          <p data-pledge aria-hidden="true" className="mt-8 font-heading text-[clamp(2.4rem,5.4vw,5rem)] leading-[1.14] text-balance">
            {PLEDGE}
          </p>
          <span data-rule aria-hidden="true" className="mx-auto mt-10 block h-px w-40 bg-gradient-to-r from-transparent via-[#B88A3E] to-transparent" />
          <p data-lead className={`mx-auto mt-8 max-w-[48ch] text-lg leading-relaxed text-balance ${colors.text}`}>
            Un espacio privado y cálido donde el tiempo se detiene y solo importa tu bienestar.
          </p>
        </div>
      </div>
    </section>
  );
}
