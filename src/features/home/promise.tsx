"use client";

import { useRef } from "react";

import { BookingLink } from "@/src/features/landing/components/action-link";
import { promiseContent } from "@/src/features/landing/content/landing-content";
import { ensureGsap, MOTION_OK, SplitText, useIsomorphicLayoutEffect } from "@/src/features/landing/motion/gsap";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";

import "./promise.css";

/**
 * La promesa en tres momentos ligados al scroll: se tacha lo «genérico», desde el tachado se abre
 * un mundo de hebras y la frase del plan se enciende palabra por palabra. Sin movimiento (o
 * sin JavaScript) se lee igual, como dos bloques uno debajo del otro.
 */
export function HomePromise({ tone }: { tone: "forest" | "stone" }) {
  const rootRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const gsap = ensureGsap();
    const mm = gsap.matchMedia();
    mm.add(
      // En pantallas muy bajas no cabe en el escenario fijo: se queda en dos bloques.
      `${MOTION_OK} and (min-height: 36rem)`,
      () => {
        const find = gsap.utils.selector(root);
        const plan = root.querySelector<HTMLElement>(".pm-plan");
        if (!plan) return;
        root.dataset.motion = "";
        // Sin aria-label en el párrafo: las palabras sueltas ya se leen bien.
        const split = SplitText.create(plan, { type: "words", aria: "none" });
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.4 },
        });
        timeline
          .fromTo(find(".pm-strike"), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "power2.inOut" }, 0.4)
          .fromTo(find(".pm-generic p"), { scale: 1 }, { scale: 0.92, duration: 2.6 }, 1.8)
          // El tachado se vuelve horizonte: una rendija que primero se estira y luego se abre.
          .fromTo(find(".pm-world"), { clipPath: "inset(56% 50% 44% 50%)" }, { clipPath: "inset(56% 0% 44% 0%)", duration: 0.8, ease: "power2.in" }, 2)
          .to(find(".pm-world"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut" }, 2.8)
          .fromTo(find(".pm-hair"), { scale: 1.3 }, { scale: 1, duration: 7.8 }, 2.2)
          .fromTo(split.words, { opacity: 0.22 }, { opacity: 1, stagger: 0.2, duration: 0.5 }, 3.8)
          .fromTo(find(".pm-glow"), { xPercent: -60 }, { xPercent: 60, duration: 6 }, 3.6)
          .fromTo(find(".pm-end"), { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.4, ease: "power2.out" }, 7.6)
          // Mientras no se ve, tampoco se puede tocar (con teclado sí se alcanza).
          .fromTo(find(".pm-end"), { pointerEvents: "none" }, { pointerEvents: "auto", duration: 0.01 }, 7.8)
          .to({}, { duration: 1 });
        return () => {
          split.revert();
          delete root.dataset.motion;
        };
      },
      root,
    );
    return () => mm.revert();
  }, []);

  // Con teclado, el botón puede recibir el foco antes de verse: la página baja hasta él.
  const reveal = () => {
    const root = rootRef.current;
    if (!root || !("motion" in root.dataset)) return;
    const end = root.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
    if (window.scrollY < end - 4) window.scrollTo({ top: end });
  };

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.promise}
      tabIndex={-1}
      aria-labelledby="home-promise-title"
      className="pm-section outline-none"
      data-tone={tone}
    >
      <h2 id="home-promise-title" className="sr-only">
        {promiseContent.title}
      </h2>
      <div className="pm-stage">
        <div className="pm-generic">
          <p>
            No hay fórmulas{" "}
            <span className="pm-word">
              genéricas.
              <span aria-hidden="true" className="pm-strike" />
            </span>
          </p>
        </div>

        <div className="pm-world">
          <div aria-hidden="true" className="pm-hair" />
          <div aria-hidden="true" className="pm-glow" />
          <div className="pm-content">
            <p className="pm-plan">Solo un plan que nace de lo que tu cabello necesita hoy.</p>
            <div className="pm-end">
              <p aria-hidden="true" className="pm-name">
                {promiseContent.title}
              </p>
              <p>Un espacio privado y cálido donde el tiempo se detiene y solo importa tu bienestar.</p>
              <div onFocus={reveal}>
                <BookingLink size="lg" message="Hola, quiero agendar mi diagnóstico capilar en Leonice.">
                  Agendar mi diagnóstico
                </BookingLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
