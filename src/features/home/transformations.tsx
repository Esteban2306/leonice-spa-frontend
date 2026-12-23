"use client";

import Image from "next/image";
import { beforeAfterAlt } from "@/src/lib/images/alt-text";
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal, Pause, Play } from "lucide-react";

import { BookingLink } from "@/src/features/landing/components/action-link";
import { storiesContent } from "@/src/features/landing/content/landing-content";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { fillRing, offsetOf } from "./rotation";
import type { PublishedStory } from "./seams";
import { useLamp } from "./use-lamp";

import "./room.css";
import "./transformations.css";

/** Una pieza del abanico: una historia con sus dos fotos, o un espacio que aún las espera. */
type Look = PublishedStory | { id: string; before: null };

// Sin historias publicadas la sección se ve igual, sin fingir resultados, nombres ni frases.
const EMPTY: Look[] = [1, 2, 3, 4, 5, 6, 7].map((number) => ({ id: `espacio-${number}`, before: null }));

const nameOf = (look: Look) => (look.before ? look.treatment : "Próximamente");

/** Cada cuánto pasa a la siguiente. */
const TURN_MS = 6000;
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (notify: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

// "Transformaciones, no reseñas de cinco estrellas": la primera palabra va en grande.
const [HEADLINE, ...REST] = storiesContent.title.split(", ");

function Photo({ look, state }: { look: Look; state: "before" | "after" }) {
  // Sin foto queda el mismo mármol, apagado de un lado y encendido del otro.
  if (!look.before) return <span className="tf-stone" data-state={state} />;
  return <Image src={look[state]} alt={beforeAfterAlt(state, look.treatment)} fill sizes="(min-width: 64rem) 30rem, 70vw" className="object-cover" draggable={false} />;
}

function setCut(frame: HTMLElement, value: number) {
  const next = Math.min(1, Math.max(0, value));
  frame.style.setProperty("--cut", next.toFixed(4));
  const range = frame.querySelector<HTMLInputElement>(".tf-range");
  if (range) range.value = String(Math.round(next * 100));
}

// Cada tarjeta tiene como mucho una animación en curso: empezar otra cancela la anterior,
// así ninguna se queda a medias aunque se pase muy rápido.
const gliding = new WeakMap<HTMLElement, number>();
const stopGlide = (frame: HTMLElement) => cancelAnimationFrame(gliding.get(frame) ?? 0);

/** Lleva el corte de una tarjeta hasta `to`, con arranque y llegada suaves. */
function glide(frame: HTMLElement, to: number, delay: number, duration: number) {
  stopGlide(frame);
  const from = Number(frame.style.getPropertyValue("--cut")) || 0;
  let start = 0;
  const run = (time: number) => {
    start ||= time + delay;
    const t = Math.min(1, Math.max(0, time - start) / duration);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    setCut(frame, from + (to - from) * eased);
    if (t < 1) gliding.set(frame, requestAnimationFrame(run));
  };
  gliding.set(frame, requestAnimationFrame(run));
}

/**
 * Galería de transformaciones: la pieza del frente está abierta y una luz recta separa el
 * antes (a su izquierda) del después (a su derecha); las demás esperan cerradas a los lados
 * y se abren al llegar. Gira sola, dentro de un hueco en la pared como el del hero.
 */
export function HomeTransformations({ stories }: { stories: PublishedStory[] }) {
  // Una sola historia se muestra sola; con varias, se repiten hasta llenar la galería.
  const single = stories.length === 1;
  const ring: Look[] = single ? stories : stories.length ? fillRing<Look>(stories, 7) : EMPTY;

  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => true);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [nudge, setNudge] = useState(0);
  const paused = choice ?? reduced;
  const held = hovering || focused || dragging;

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLElement | null>(null);
  const drag = useRef(false);
  const swipe = useRef<number | null>(null);
  const swiped = useRef(false);

  const index = active % ring.length;
  const current = ring[index];

  useLamp(rootRef);

  // Con mouse, cada tarjeta refleja la lámpara desde donde está.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      root.querySelectorAll<HTMLElement>(".tf-glare").forEach((glare) => {
        const box = glare.parentElement!.getBoundingClientRect();
        glare.style.transform = `translate3d(${(x - box.left - box.width / 2).toFixed(0)}px, ${(y - box.top).toFixed(0)}px, 0)`;
      });
    };
    const follow = (event: globalThis.PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const park = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      root.querySelectorAll<HTMLElement>(".tf-glare").forEach((glare) => (glare.style.transform = ""));
    };
    root.addEventListener("pointermove", follow, { passive: true });
    root.addEventListener("pointerleave", park);
    return () => {
      park();
      root.removeEventListener("pointermove", follow);
      root.removeEventListener("pointerleave", park);
    };
  }, []);

  // Cada tarjeta guarda su propio corte (--cut): así la que sale se cierra sin saltos
  // mientras la que llega se abre. Se escribe directo, sin volver a renderizar.
  const cut = (value: number) => {
    if (frontRef.current) setCut(frontRef.current, value);
  };

  const stopSweep = () => {
    if (frontRef.current) stopGlide(frontRef.current);
  };

  const show = (next: number) => {
    stopSweep();
    setActive(((next % ring.length) + ring.length) % ring.length);
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) rootRef.current?.setAttribute("data-shown", "");
      },
      { threshold: 0.45 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Relevo: la luz de la tarjeta que sale se retira, y la de la que llega la recorre
  // una sola vez cuando ya está quieta al frente.
  useEffect(() => {
    const front = stageRef.current?.querySelector<HTMLElement>('.tf-card[data-offset="0"] .tf-frame') ?? null;
    const last = frontRef.current;
    frontRef.current = front;
    if (last && last !== front) {
      stopGlide(last);
      if (reduced) setCut(last, 0);
      else glide(last, 0, 0, 700);
    }
  }, [index, reduced]);

  useEffect(() => {
    const front = frontRef.current;
    if (!front) return;
    if (reduced) {
      setCut(front, 0.5);
      return;
    }
    if (!inView) return;
    glide(front, 0.5, 800, 1500);
    return () => stopGlide(front);
  }, [index, inView, reduced]);

  // Giro automático: se detiene mientras la persona la está mirando de cerca.
  useEffect(() => {
    if (single || !inView || paused || held) return;
    const timer = window.setTimeout(() => {
      if (document.hidden) setNudge((value) => value + 1);
      else show(index + 1);
    }, TURN_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- show solo depende de lo que ya está aquí
  }, [index, single, inView, paused, held, nudge]);

  const take = () => {
    stopSweep();
    setNudge((value) => value + 1);
  };

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    // Con mouse basta pasar por encima; en táctil se arrastra.
    if (event.pointerType !== "mouse" && !drag.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    stopSweep();
    cut((event.clientX - box.left) / box.width);
  };

  const release = () => {
    drag.current = false;
    setDragging(false);
    setNudge((value) => value + 1);
  };

  const hover = (value: boolean) => (event: PointerEvent) => {
    if (event.pointerType === "mouse") setHovering(value);
  };

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.stories}
      tabIndex={-1}
      aria-labelledby="home-stories-title"
      className="tf-section outline-none"
    >
      <div
        className="tf-niche"
        onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
        onBlur={() => setFocused(false)}
      >
        {/* La estrategia de luz del hero, más tenue: desde arriba, en el canto y siguiendo el puntero. */}
        <div aria-hidden="true" className="tf-room">
          <div className="tf-toplight" />
          <div className="hp-lamp" />
          <div className="tf-cove" />
        </div>

        <h2 id="home-stories-title" className="tf-title" aria-label={storiesContent.title}>
          <span aria-hidden="true" className="tf-headline">
            {HEADLINE}
          </span>
          {REST.length > 0 && (
            <span aria-hidden="true" className="tf-aside">
              {REST.join(", ")}
            </span>
          )}
        </h2>

        <div
          ref={stageRef}
          className="tf-stage"
          // Deslizar sobre los costados gira el abanico; la tarjeta del frente tiene su propio gesto.
          onPointerDown={(event) => {
            swiped.current = false;
            swipe.current = event.clientX;
          }}
          onPointerUp={(event) => {
            const from = swipe.current;
            swipe.current = null;
            if (from === null || Math.abs(event.clientX - from) < 40) return;
            swiped.current = true;
            show(index + (event.clientX < from ? 1 : -1));
          }}
          onPointerCancel={() => (swipe.current = null)}
        >
          {ring.map((look, position) => {
            const offset = offsetOf(position, index, ring.length);
            if (Math.abs(offset) > 3) return null;
            const front = offset === 0;
            return (
              <div
                key={`${look.id}-${position}`}
                className="tf-card"
                data-offset={offset}
                aria-hidden={Math.abs(offset) > 1 ? true : undefined}
                onPointerEnter={hover(true)}
                onPointerLeave={hover(false)}
              >
                <div
                  className={front ? "tf-frame tf-front" : "tf-frame tf-side"}
                  onPointerDown={(event) => {
                    if (!front) return;
                    event.stopPropagation();
                    drag.current = true;
                    setDragging(true);
                    event.currentTarget.setPointerCapture(event.pointerId);
                    take();
                    follow(event);
                  }}
                  onPointerMove={front ? follow : undefined}
                  onPointerUp={(event) => {
                    if (!front) return;
                    event.stopPropagation();
                    release();
                  }}
                  onPointerCancel={front ? release : undefined}
                >
                  <div className="tf-layer">
                    <Photo look={look} state="before" />
                  </div>
                  <div className="tf-layer tf-after">
                    <Photo look={look} state="after" />
                  </div>
                  <span aria-hidden="true" className="tf-lit">
                    <span className="tf-glare" />
                  </span>
                  <span aria-hidden="true" className="tf-light">
                    <span className="tf-knob">
                      <MoveHorizontal className="size-4" />
                    </span>
                  </span>
                  <span aria-hidden="true" className="tf-chips">
                    <span className="tf-chip tf-chip-before">Antes</span>
                    <span className="tf-chip tf-chip-after">Después</span>
                  </span>
                  {look.before && (
                    <span aria-hidden="true" className="tf-name">
                      {look.treatment}
                    </span>
                  )}
                  {front ? (
                    // Mismo control para teclado y lector de pantalla.
                    <input
                      type="range"
                      min={0}
                      max={100}
                      defaultValue={50}
                      className="tf-range"
                      aria-label={look.before ? `Comparar antes y después: ${look.treatment}` : "Comparador de antes y después, aún sin fotos"}
                      onChange={(event) => {
                        take();
                        cut(Number(event.target.value) / 100);
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      className="tf-pick"
                      tabIndex={Math.abs(offset) === 1 ? 0 : -1}
                      aria-label={`Ver ${offset < 0 ? "la anterior" : "la siguiente"}: ${nameOf(look)}`}
                      onClick={(event) => {
                        if (swiped.current) return;
                        show(position);
                        // Con teclado este botón desaparece: el foco pasa al control de la tarjeta.
                        if (event.detail !== 0) return;
                        window.requestAnimationFrame(() =>
                          stageRef.current?.querySelector<HTMLElement>(".tf-range")?.focus({ preventScroll: true }),
                        );
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {!single && (
          <div className="tf-controls">
            <button type="button" aria-label="Transformación anterior" onClick={() => show(index - 1)} className="tf-arrow">
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" aria-label={paused ? "Reanudar el giro" : "Pausar el giro"} onClick={() => setChoice(!paused)} className="tf-pause">
              {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
            </button>
            <button type="button" aria-label="Transformación siguiente" onClick={() => show(index + 1)} className="tf-arrow">
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="tf-foot">
          {current.before ? (
            <figure key={current.id} className="tf-quote">
              <figcaption className="tf-treatment">{current.treatment}</figcaption>
              {current.quote && <blockquote>“{current.quote}”</blockquote>}
              {current.author && <p>{current.author}</p>}
            </figure>
          ) : (
            <div className="tf-quote">
              <p className="tf-treatment">Próximamente</p>
              <p>Aquí verás cambios reales de nuestras clientas.</p>
            </div>
          )}
          <BookingLink
            size="lg"
            variant="ink"
            message={
              current.before
                ? `Hola, vi el resultado de ${current.treatment} y quiero un cambio así.`
                : "Hola, quiero un cambio en mi cabello. ¿Me orientan?"
            }
          >
            {current.before ? "Quiero un cambio así" : "Quiero mi cambio"}
          </BookingLink>
        </div>
      </div>
    </section>
  );
}
