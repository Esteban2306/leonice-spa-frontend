"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

import { BookingLink } from "@/src/features/landing/components/action-link";
import { visitContent } from "@/src/features/landing/content/landing-content";
import type { OpeningHoursRow } from "@/src/features/landing/lib/opening-hours";
import { formatWhatsappDisplay, SECTION_IDS, siteContact, whatsappHref } from "@/src/features/landing/lib/site-config";

import "./visit.css";

// "Tu cabello merece | un plan, | no solo un producto": la idea del medio va en oro.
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
    // Entrada única: solo se esconde lo que aún está por llegar, y sin JavaScript todo se ve.
    let reveal: IntersectionObserver | undefined;
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches && root.getBoundingClientRect().top > window.innerHeight) {
      root.dataset.wait = "";
      reveal = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          delete root.dataset.wait;
          reveal?.disconnect();
        },
        { rootMargin: "0px 0px -20% 0px" },
      );
      reveal.observe(root);
    }
    // El mapa se pide un poco antes de llegar, no al abrir la página.
    const map = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        map.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    map.observe(root);
    return () => {
      reveal?.disconnect();
      map.disconnect();
      delete root.dataset.wait;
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
      <h2 id="home-visit-title" className="vs-title">
        <span>
          {BEFORE.trim()} <em>un plan,</em>
        </span>{" "}
        <span>{AFTER.trim()}</span>
      </h2>

      <div className="vs-card">
        <div className="vs-info">
          <div className="vs-place">
            <h3 className="sr-only">Ven a visitarnos</h3>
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
            <>
              <h3 className="sr-only">Te esperamos</h3>
              <dl className="vs-hours">
                {hours.map((row) => (
                  <div key={row.days}>
                    <dt>{row.days}</dt>
                    {/* Las dos franjas del día, una debajo de la otra. */}
                    <dd>
                      {row.hours.split(" y ").map((span) => (
                        <span key={span}>{span}</span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          <div className="vs-talk">
            <BookingLink variant="ink" size="lg">
              Agendar por WhatsApp
            </BookingLink>
            {phone &&
              (chat ? (
                <a className="vs-phone" href={chat} target="_blank" rel="noopener noreferrer">
                  {phone}
                </a>
              ) : (
                <p className="vs-phone">{phone}</p>
              ))}
          </div>

          <a className="vs-review" href={siteContact.googleReviewUrl} target="_blank" rel="noopener noreferrer">
            {visitContent.reviewTitle}
          </a>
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
