"use client";

import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { ensureGsap, MOTION_OK, ScrollTrigger, useIsomorphicLayoutEffect } from "@/src/features/landing/motion/gsap";

type Timeline = ReturnType<typeof import("gsap").gsap.timeline>;

/** Posición en la página según el diseño, sin contar transformaciones. */
function layoutTop(node: HTMLElement) {
  let top = 0;
  for (let current: HTMLElement | null = node; current; current = current.offsetParent as HTMLElement | null) top += current.offsetTop;
  return top;
}

/**
 * Entradas y salidas de cada sección, al estilo de una presentación: cada una tiene su propio
 * gesto y todas comparten ritmo. Al salir, el gesto se deshace más rápido y al volver se repite.
 * Solo opacity, transform y clip-path, y nunca sobre lo que miden el estante fijado o el envase que vuela.
 */
export function SectionScenes() {
  useIsomorphicLayoutEffect(() => {
    const gsap = ensureGsap();
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const find = (id: string, selector = "") => {
        const section = document.getElementById(id);
        return selector ? (section?.querySelector<HTMLElement>(selector) ?? null) : section;
      };

      /**
       * Escena que entra cuando el borde superior de `anchor` pasa por `enter` (fracción del alto de
       * la ventana) y sale cuando su borde `edge` sube hasta `exit`, aún a la vista. Las medidas son
       * del diseño, no de lo que se ve: la propia animación no las mueve.
       */
      const scene = (anchor: HTMLElement | null, build: (timeline: Timeline) => void, { enter = 0.84, exit = 0.08, edge = "top" } = {}) => {
        if (!anchor) return;
        const timeline = gsap.timeline({ paused: true, defaults: { duration: 1.1, ease: "power3.out" } });
        build(timeline);
        const sync = (self: ScrollTrigger) => {
          if (self.isActive) timeline.timeScale(1).play();
          else timeline.timeScale(2).reverse();
        };
        ScrollTrigger.create({
          start: () => layoutTop(anchor) - window.innerHeight * enter,
          // Por el borde superior, nunca más de 70 px: así un salto con el menú no la deja ya salida.
          end: () =>
            edge === "bottom"
              ? layoutTop(anchor) + anchor.offsetHeight - window.innerHeight * exit
              : layoutTop(anchor) - Math.min(70, window.innerHeight * exit),
          onToggle: sync,
          onRefresh: sync,
        });
      };

      /** Salida ligada al scroll, para lo que ya tiene su propia entrada. */
      const leave = (target: HTMLElement | null, trigger: HTMLElement | null, to: Record<string, number>, start: string, end: string) => {
        if (!target || !trigger) return;
        gsap.fromTo(target, { opacity: 1, y: 0, scale: 1 }, { ...to, ease: "none", immediateRender: false, scrollTrigger: { trigger, start, end, scrub: 0.5 } });
      };

      // Hero: el mensaje sube y se desvanece al dejarlo.
      leave(find(SECTION_IDS.home, ".hp-copy"), find(SECTION_IDS.home), { y: -70, opacity: 0.1 }, "top top", "bottom 25%");

      // Ritual: el titular se aleja hacia el fondo.
      const ritual = find(SECTION_IDS.why, ".rt-heading");
      leave(ritual, ritual, { scale: 0.9, opacity: 0.15 }, "bottom 14%", "bottom -8%");

      // Productos: el encabezado se descubre de izquierda a derecha, como al levantar una etiqueta.
      const stage = find(SECTION_IDS.products, "[data-flight-stage]");
      const heading = stage?.firstElementChild as HTMLElement | null | undefined;
      if (stage && heading) {
        const pinned = window.matchMedia("(min-width: 64rem) and (min-height: 720px)").matches;
        scene(
          pinned ? find(SECTION_IDS.products) : heading,
          (timeline) => {
            timeline.fromTo(
              heading.children,
              { clipPath: "inset(-40% 110% -40% -10%)", opacity: 0 },
              { clipPath: "inset(-40% -10% -40% -10%)", opacity: 1, stagger: 0.18, ease: "power2.inOut" },
            );
          },
          pinned ? { enter: 0.7, exit: 0.995, edge: "bottom" } : { enter: 0.7 },
        );
      }

      // Procedimientos: el título baja como un telón. La hebra tiene su propio giro (treatments.tsx).
      const head = find(SECTION_IDS.treatments, ".th-head");
      scene(head, (timeline) => {
        timeline.from(head, { y: -56, opacity: 0, duration: 1.2 });
      });

      // Transformaciones: las dos frases se encuentran y el abanico se acerca.
      const title = find(SECTION_IDS.stories, ".tf-title");
      scene(title, (timeline) => {
        if (!title) return;
        timeline.from(title.children[0], { x: -110, opacity: 0 });
        if (title.children[1]) timeline.from(title.children[1], { x: 110, opacity: 0 }, 0.15);
      });
      const fan = find(SECTION_IDS.stories, ".tf-stage");
      scene(
        fan,
        (timeline) => {
          if (!fan) return;
          // Tres tiempos, cada uno de abajo hacia arriba: primero la del centro, luego las dos de
          // al lado y al final las de los bordes. Se anima el marco: la tarjeta ya lleva su
          // propia posición en curva y no se toca. Al salir se deshace al revés.
          const beats = [["0"], ["-1", "1"], ["-2", "2"]];
          beats.forEach((offsets, beat) => {
            const frames = offsets.flatMap((offset) =>
              Array.from(fan.querySelectorAll<HTMLElement>(`.tf-card[data-offset="${offset}"] .tf-frame`)),
            );
            if (frames.length) timeline.from(frames, { y: 110, opacity: 0, duration: 0.95, ease: "power3.out" }, beat * 0.34);
          });
        },
        { enter: 0.94, exit: 0.55, edge: "bottom" },
      );

      // Promesa: la frase llega de cerca, como al enfocar.
      const pledge = find(SECTION_IDS.promise, "[data-scene]");
      scene(
        pledge,
        (timeline) => {
          timeline.from(pledge, { scale: 1.14, opacity: 0, duration: 1.2, ease: "power2.out" });
        },
        { enter: 0.8, exit: 0.28, edge: "bottom" },
      );

      // Visita: los renglones suben uno tras otro, «un plan» se asienta y la tarjeta se levanta.
      const words = find(SECTION_IDS.contact, ".vs-title");
      scene(
        words,
        (timeline) => {
          if (!words) return;
          const [first, plan, last] = words.children;
          // Al salir se deshace al revés: primero el renglón de abajo, que es el que aún se ve.
          timeline
            .from(first, { y: 70, opacity: 0 })
            .from(plan, { scale: 1.4, opacity: 0, duration: 1.4, ease: "expo.out" }, 0.15)
            .from(last, { y: 70, opacity: 0 }, 0.4);
        },
        { exit: 0.24, edge: "bottom" },
      );

      // La tarjeta no tiene tiempo propio: se funde al ritmo del scroll, al llegar y al irse.
      const card = find(SECTION_IDS.contact, ".vs-card");
      if (card) {
        const clamp = gsap.utils.clamp(0, 1);
        const fade = gsap.quickTo(card, "opacity", { duration: 0.25, ease: "power1.out" });
        const lift = gsap.quickTo(card, "y", { duration: 0.25, ease: "power1.out" });
        const paint = () => {
          const view = window.innerHeight;
          const top = layoutTop(card) - window.scrollY;
          // Aparece entre el borde de abajo y el 72 % de la pantalla; se va cuando su final sube.
          const arriving = clamp((view - top) / (view * 0.28));
          const leaving = clamp((top + card.offsetHeight - view * 0.15) / (view * 0.45));
          fade(Math.min(arriving, leaving));
          lift(36 * (1 - arriving));
        };
        gsap.set(card, { opacity: 0 });
        ScrollTrigger.create({ start: 0, end: "max", onUpdate: paint, onRefresh: paint });
      }
    });

    return () => mm.revert();
  }, []);

  return null;
}
