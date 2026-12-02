"use client";

import { useRef, type PointerEvent } from "react";
import Link from "next/link";
import { CalendarDays, ShoppingBag } from "lucide-react";

import { scrollToSection } from "@/src/features/landing/motion/scroll-to-section";
import { PRODUCTS_PAGE } from "@/src/features/landing/lib/catalog-links";
import { SECTION_IDS, whatsappHref } from "@/src/features/landing/lib/site-config";

/** Cuánto puede desplazarse el botón imantado, en píxeles. */
const PULL = 14;

const clamp = (value: number) => Math.max(-PULL, Math.min(PULL, value));

/** Agendar (imantado: se acerca al puntero) y ver productos, con el mismo tamaño. */
export function HeroActions({ bookingLabel }: { bookingLabel: string }) {
  const magnetRef = useRef<HTMLAnchorElement>(null);
  const booking = whatsappHref("Hola, quiero agendar mi diagnóstico capilar en Leonice.");

  const pull = (event: PointerEvent<HTMLSpanElement>) => {
    const node = magnetRef.current;
    if (!node || event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Se mide la zona, que no se mueve, para que el botón no persiga su propia posición.
    const zone = event.currentTarget.getBoundingClientRect();
    const x = clamp((event.clientX - (zone.left + zone.width / 2)) * 0.22);
    const y = clamp((event.clientY - (zone.top + zone.height / 2)) * 0.38);
    node.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  };
  const release = () => {
    if (magnetRef.current) magnetRef.current.style.translate = "";
  };

  return (
    <>
      {/* La zona es más grande que el botón: la atracción empieza antes de tocarlo. */}
      <span className="hp-magnet" onPointerMove={pull} onPointerLeave={release}>
        <span className="hp-cta">
          <a
            ref={magnetRef}
            href={booking ?? `#${SECTION_IDS.contact}`}
            {...(booking ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            onClick={(event) => {
              if (booking) return;
              event.preventDefault();
              scrollToSection(SECTION_IDS.contact);
            }}
            className="hp-button hp-button-book"
          >
            <span aria-hidden="true" className="hp-button-fill" />
            <span className="hp-button-label">
              <span className="hp-short">Agendar</span>
              <span className="hp-long">{bookingLabel}</span>
            </span>
            <span aria-hidden="true" className="hp-button-icon">
              <CalendarDays className="size-5" strokeWidth={1.75} />
            </span>
          </a>
        </span>
      </span>
      <span className="hp-cta">
        <Link href={PRODUCTS_PAGE} className="hp-button hp-button-shop">
          <span aria-hidden="true" className="hp-button-fill" />
          <span className="hp-roll">
            <span>
              <span className="hp-short">Productos</span>
              <span className="hp-long">Ver productos</span>
            </span>
            <span aria-hidden="true">
              <span className="hp-short">Productos</span>
              <span className="hp-long">Ver productos</span>
            </span>
          </span>
          <span aria-hidden="true" className="hp-button-icon">
            <ShoppingBag className="size-5" strokeWidth={1.75} />
          </span>
        </Link>
      </span>
    </>
  );
}
