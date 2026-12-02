"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Copy } from "lucide-react";

import { ActionLink, BookingLink } from "@/src/features/landing/components/action-link";
import { visitContent } from "@/src/features/landing/content/landing-content";
import type { OpeningHoursRow } from "@/src/features/landing/lib/opening-hours";
import { formatWhatsappDisplay, SECTION_IDS, siteContact, whatsappHref } from "@/src/features/landing/lib/site-config";

import "./visit.css";

/** Lado de cada rosetón de public/patterns/roseton.svg. */
const TILE = 168;

// Destellos sobre las estrellas del patrón, en tablero. El retardo crece con la distancia al
// centro: la luz se propaga en ondas hacia afuera.
const GLINTS = Array.from({ length: 13 * 9 }, (_, index) => ({ x: (index % 13) - 6, y: Math.floor(index / 13) - 4 })).filter(
  ({ x, y }) => (x + y) % 2 === 0,
);

// "Tu cabello merece | un plan, | no solo un producto": el centro del titular se destaca.
const [BEFORE, AFTER = ""] = visitContent.title.split("un plan,");

export function HomeVisit({ hours }: { hours: OpeningHoursRow[] | null }) {
  const rootRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [near, setNear] = useState(false);
  const phone = formatWhatsappDisplay();
  const chat = whatsappHref("Hola, quiero agendar una cita en Leonice.");
  const [street, ...city] = siteContact.address.split(", ");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // La luz solo corre mientras se ve; la hebra vuelve a dibujarse en cada visita.
    const live = new IntersectionObserver(
      ([entry]) => {
        root.toggleAttribute("data-live", entry.isIntersecting);
        root.toggleAttribute("data-shown", entry.isIntersecting);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    // El mapa se pide un poco antes de llegar, no al abrir la página.
    const map = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        map.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    live.observe(root);
    map.observe(root);
    return () => {
      live.disconnect();
      map.disconnect();
    };
  }, []);

  const copy = () => {
    navigator.clipboard?.writeText(siteContact.address).then(
      () => setCopied(true),
      () => {},
    );
  };

  return (
    <section ref={rootRef} id={SECTION_IDS.contact} tabIndex={-1} aria-labelledby="home-visit-title" className="vs-section outline-none">
      <div aria-hidden="true" className="vs-scene">
        <span className="vs-pattern" />
        <span className="vs-halo" />
        {GLINTS.map(({ x, y }) => (
          <span
            key={`${x}:${y}`}
            className="vs-glint"
            data-side={Math.abs(x) > 2 || undefined}
            style={{ left: `calc(50% + ${x * TILE}px)`, top: `calc(50% + ${y * TILE}px)`, "--wave": `${(Math.hypot(x, y) * 0.55).toFixed(2)}s` } as CSSProperties}
          />
        ))}
      </div>

      <h2 id="home-visit-title" className="vs-title" aria-label={visitContent.title}>
        <span aria-hidden="true">{BEFORE.trim()}</span>
        <span aria-hidden="true" className="vs-plan">
          un plan,
          {/* La hebra de cabello subraya lo que importa. */}
          <svg viewBox="0 0 320 40" preserveAspectRatio="none">
            <path pathLength="1" d="M4 24C70 6 128 36 196 20S292 8 316 14" />
            <path pathLength="1" d="M18 33C90 16 150 40 222 27S286 20 304 23" />
          </svg>
        </span>
        <span aria-hidden="true">{AFTER.trim()}</span>
      </h2>

      <div className="vs-card">
        <div className="vs-column">
          <h3>Ven a visitarnos</h3>
          <address>
            <span>{street}</span>
            {city.join(", ")}
          </address>
          <div className="vs-links">
            <a href={siteContact.mapsUrl} target="_blank" rel="noopener noreferrer">
              Cómo llegar
            </a>
            <button type="button" onClick={copy}>
              {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
              <span aria-live="polite">{copied ? "Dirección copiada" : "Copiar dirección"}</span>
            </button>
          </div>
        </div>

        {hours && (
          <div className="vs-column">
            <h3>Te esperamos</h3>
            <dl>
              {hours.map((row) => (
                <div key={row.days} className="vs-hour">
                  <dt>{row.days}</dt>
                  <span aria-hidden="true" />
                  <dd>{row.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="vs-column vs-talk">
          <h3>Escríbenos</h3>
          {phone &&
            (chat ? (
              <a className="vs-phone" href={chat} target="_blank" rel="noopener noreferrer">
                {phone}
              </a>
            ) : (
              <p className="vs-phone">{phone}</p>
            ))}
          <BookingLink variant="ink" size="lg">
            Agendar por WhatsApp
          </BookingLink>
          <ActionLink variant="link" href={siteContact.googleReviewUrl} arrow={false} className="!decoration-[#062112]">
            {visitContent.reviewTitle}
          </ActionLink>
        </div>

        {/* El hueco del mapa existe desde el principio: al cargar no mueve nada. */}
        <div className="vs-map">
          <a href={siteContact.mapsUrl} target="_blank" rel="noopener noreferrer">
            Abrir en Google Maps
          </a>
          {near && <iframe src={siteContact.mapEmbedUrl} title="Mapa de Leonice Arenas Spa Capilar" referrerPolicy="no-referrer-when-downgrade" />}
        </div>
      </div>
    </section>
  );
}
