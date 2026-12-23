"use client";

import Image from "next/image";
import { treatmentAlt } from "@/src/lib/images/alt-text";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";

import { ActionLink, BookingLink } from "@/src/features/landing/components/action-link";
import { treatmentsContent, type LandingCatalog, type LandingTreatment } from "@/src/features/landing/content/landing-content";
import { landingTreatmentHref, TREATMENTS_PAGE } from "@/src/features/landing/lib/catalog-links";
import { formatDuration, formatThousandsCop } from "@/src/features/landing/lib/format";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { ScrollTrigger } from "@/src/features/landing/motion/gsap";
import { offsetOf } from "./rotation";
import { byTime, halfHours, TIME_FILTERS, type TimeFilterId } from "./treatment-times";
import { useLamp } from "./use-lamp";

import "./room.css";
import "./treatments.css";

/** Con menos tratamientos que estos, la hebra no da la vuelta (se verían saltos). */
const LOOP_FROM = 7;

const priceOf = (treatment: LandingTreatment) => treatment.promotion?.priceFromThousands ?? treatment.priceFromThousands;

/**
 * La hebra de luz: los tratamientos son cuentas sobre una hebra de cabello en arco. La que
 * llega a la cresta se enciende y su foto queda colgando de ella, en grande, con el relato a
 * un lado y la decisión (precio, tiempo y cita) al otro. Se elige tocando, arrastrando o
 * con las flechas; no se mueve sola ni depende del scroll.
 */
export function HomeTreatments({
  catalog,
  fits,
  stills,
}: {
  catalog: LandingCatalog;
  fits: Record<string, string[]>;
  /** Foto fija por tratamiento cuando aún no tiene una propia (un fotograma de su video). */
  stills: Record<string, string>;
}) {
  const rootRef = useRef<HTMLElement>(null);
  useLamp(rootRef);
  const [filter, setFilter] = useState<TimeFilterId>("todos");
  const [active, setActive] = useState(0);
  // Giro de presentación: la primera vez que la hebra entra, da una vuelta completa a toda prisa.
  const [spinning, setSpinning] = useState(false);
  const strandRef = useRef<HTMLDivElement>(null);
  const spinTimer = useRef(0);
  const spun = useRef(false);
  const drag = useRef<number | null>(null);
  const dragged = useRef(false);

  const featured = new Set(catalog.featured.map((treatment) => treatment.id));
  const ordered = catalog.all.toSorted(
    (a, b) => Number(featured.has(b.id)) - Number(featured.has(a.id)) || b.priceFromThousands - a.priceFromThousands,
  );
  const list = byTime(ordered, filter);
  const total = list.length;
  const loops = total >= LOOP_FROM;
  const index = Math.min(active, Math.max(0, total - 1));
  // Mientras gira, la ficha se queda en el primero: así no parpadea la foto ni se anuncia cada paso.
  const current = list[spinning ? 0 : index];

  const stopSpin = () => {
    spun.current = true;
    if (!spinning) return;
    window.clearTimeout(spinTimer.current);
    setSpinning(false);
    setActive(0);
  };

  const count = catalog.all.length;
  useEffect(() => {
    const strand = strandRef.current;
    if (!strand || count < LOOP_FROM || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (spun.current) return;
        spun.current = true;
        setSpinning(true);
        let step = 0;
        const turn = () => {
          step += 1;
          // Arranca como un destello y frena al llegar de nuevo al primero.
          const wait = 38 + 170 * (step / count) ** 4;
          strand.style.setProperty("--spin", `${Math.round(wait)}ms`);
          setActive(step % count);
          spinTimer.current = window.setTimeout(step < count ? turn : () => setSpinning(false), wait);
        };
        spinTimer.current = window.setTimeout(turn, 120);
      },
      { threshold: 0.6 },
    );
    observer.observe(strand);
    return () => {
      observer.disconnect();
      window.clearTimeout(spinTimer.current);
    };
  }, [count]);

  const move = (step: number) => {
    if (!total) return;
    stopSpin();
    const from = spinning ? 0 : index;
    setActive(loops ? (((from + step) % total) + total) % total : Math.min(total - 1, Math.max(0, from + step)));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowRight" ? 1 : -1);
    // El foco acompaña a la cuenta elegida.
    const strand = event.currentTarget as HTMLElement;
    window.requestAnimationFrame(() => strand.querySelector<HTMLElement>("[aria-current]")?.focus({ preventScroll: true }));
  };
  const release = (event: PointerEvent) => {
    const start = drag.current;
    drag.current = null;
    if (start === null) return;
    const distance = event.clientX - start;
    if (Math.abs(distance) < 40) return;
    dragged.current = true;
    // Un arrastre largo avanza varias cuentas de una vez.
    move(-Math.sign(distance) * Math.min(3, Math.round(Math.abs(distance) / 150) || 1));
  };

  if (!catalog.all.length) return null;
  // La foto elegida y sus dos vecinas quedan montadas: el cambio es un fundido sin huecos.
  const near = current
    ? list.filter((_, position) => Math.abs(loops ? offsetOf(position, spinning ? 0 : index, total) : position - index) <= 1)
    : [];
  const photoOf = (treatment: LandingTreatment) => treatment.image ?? stills[treatment.id];
  // Arrastrar la hebra o la foto pasa de tratamiento.
  const swipe = {
    onPointerDown: (event: PointerEvent) => {
      stopSpin();
      dragged.current = false;
      drag.current = event.clientX;
    },
    // Ya en pleno arrastre se captura el puntero, para que soltar fuera también cuente.
    // No al presionar: eso se llevaría el clic de las cuentas.
    onPointerMove: (event: PointerEvent) => {
      if (drag.current !== null && Math.abs(event.clientX - drag.current) > 10) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    },
    onPointerUp: release,
    onPointerCancel: () => (drag.current = null),
  };

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.treatments}
      tabIndex={-1}
      aria-labelledby="home-treatments-title"
      className="th-section outline-none"
    >
      {/* El escenario: fondo liso con luz suave, grano fino y la lámpara del puntero. */}
      <div aria-hidden="true" className="th-scene">
        <span className="th-grain" />
        <span className="th-spot" />
        <div className="hp-lamp" />
      </div>

      <div className="th-head">
        <h2 id="home-treatments-title" className="th-title">
          {treatmentsContent.title}
        </h2>
        <div role="group" aria-label="¿Cuánto tiempo tienes?" className="th-times">
          <span aria-hidden="true">¿Cuánto tiempo tienes?</span>
          {TIME_FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filter === option.id}
              disabled={!byTime(ordered, option.id).length}
              onClick={() => {
                stopSpin();
                setFilter(option.id);
                setActive(0);
              }}
            >
              {option.label}
              <small aria-hidden="true">{byTime(ordered, option.id).length}</small>
              <span className="sr-only">, {byTime(ordered, option.id).length} tratamientos</span>
            </button>
          ))}
        </div>
      </div>

      <div
        ref={strandRef}
        data-spin={spinning || undefined}
        role="group"
        aria-roledescription="carrusel"
        aria-label="Elige un tratamiento"
        className="th-strand"
        onKeyDown={onKeyDown}
        {...swipe}
        onClickCapture={(event) => {
          // Un clic de teclado (detail 0) no viene de un arrastre.
          if (!dragged.current || event.detail === 0) return;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {/* y = x² en unidades de separación, la misma curva que siguen las cuentas. */}
        <svg aria-hidden="true" className="th-hair" viewBox="-5 0 10 25" preserveAspectRatio="none" fill="none">
          <path d="M-5 25 Q0 -25 5 25" vectorEffect="non-scaling-stroke" />
          <path d="M-5 26.1 Q0 -24 5 24" vectorEffect="non-scaling-stroke" />
        </svg>
        {list.map((treatment, position) => {
          const offset = loops ? offsetOf(position, index, total) : position - index;
          return (
            <button
              key={treatment.id}
              type="button"
              className="th-bead"
              data-far={Math.min(4, Math.abs(offset))}
              aria-current={offset === 0 ? "true" : undefined}
              tabIndex={offset === 0 ? 0 : -1}
              style={{ "--o": Math.max(-4, Math.min(4, offset)) } as CSSProperties}
              onClick={() => {
                stopSpin();
                setActive(position);
              }}
            >
              <span aria-hidden="true" className="th-light" />
              <span className="th-name">{treatment.name}</span>
            </button>
          );
        })}
      </div>

      {current && (
        <article className="th-card">
          {/* Se anuncia solo el nombre y la posición, no toda la ficha. */}
          <p className="sr-only" aria-live={spinning ? "off" : "polite"}>
            {current.name}, {index + 1} de {total}
          </p>
          <div key={`story-${current.id}`} className="th-card-story">
            <h3>{current.name}</h3>
            <p>{current.copy.summary}</p>
            {Boolean(fits[current.id]?.length) && (
              <>
                <p className="th-fits-lead">Te sirve si:</p>
                <ul>
                  {fits[current.id].slice(0, 2).map((fit) => (
                    <li key={fit}>{fit}</li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="th-window">
            <figure className="th-photo" {...swipe}>
              {near.map((treatment) => {
                const shown = treatment.id === current.id;
                const photo = photoOf(treatment);
                return (
                  <div key={treatment.id} className="th-shot" data-shown={shown || undefined} aria-hidden={shown ? undefined : true}>
                    {photo ? (
                      <Image
                        src={photo}
                        alt={shown ? treatmentAlt(treatment.name, treatment.copy.summary) : ""}
                        fill
                        unoptimized
                        draggable={false}
                        sizes="(min-width: 64rem) 29rem, 90vw"
                        className="object-cover"
                      />
                    ) : (
                      <span className="th-slot">
                        <ImageIcon className="size-6" strokeWidth={1.25} aria-hidden="true" />
                        <span>{treatment.name}</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </figure>
            <button type="button" className="th-arrow" data-side="prev" aria-label="Tratamiento anterior" onClick={() => move(-1)} disabled={!loops && index === 0}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className="th-arrow" data-side="next" aria-label="Tratamiento siguiente" onClick={() => move(1)} disabled={!loops && index >= total - 1}>
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <p className="th-count" aria-hidden="true">
              {(spinning ? 0 : index) + 1} de {total}
            </p>
          </div>

          <div key={`deal-${current.id}`} className="th-card-deal">
            <p className="th-price">
              <span>Desde</span>
              <strong>{formatThousandsCop(priceOf(current))}</strong>
              {current.promotion && <em>{current.promotion.name}</em>}
            </p>
            <div className="th-clock">
              <span aria-hidden="true">
                {Array.from({ length: 6 }, (_, slot) => (
                  <i key={slot} data-on={slot < halfHours(current.durationMinutes) || undefined} />
                ))}
              </span>
              <p>
                {formatDuration(current.durationMinutes)}
                {current.requiresAssessment && " · con valoración previa"}
              </p>
            </div>
            <BookingLink size="lg" className="w-full" message={`Hola, quiero agendar ${current.name} en Leonice.`}>
              Agendar este
            </BookingLink>
            <Link href={landingTreatmentHref(current)} className="th-detail">
              Ver todo sobre este tratamiento
            </Link>
          </div>
        </article>
      )}

      <div className="th-foot">
        <details onToggle={() => ScrollTrigger.refresh()}>
          <summary>Ver los {catalog.all.length} en una lista</summary>
          <ul>
            {ordered.map((treatment) => (
              <li key={treatment.id}>
                <Link href={landingTreatmentHref(treatment)}>
                  <span>{treatment.name}</span>
                  <span className="tabular-nums">{formatThousandsCop(priceOf(treatment))}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
        <ActionLink variant="link-cream" href={TREATMENTS_PAGE}>
          Ver el catálogo completo
        </ActionLink>
      </div>
    </section>
  );
}
