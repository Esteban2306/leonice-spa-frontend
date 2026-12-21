"use client";

import { useEffect, useRef, type CSSProperties } from "react";

import { heroContent } from "@/src/features/landing/content/landing-content";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { HeroActions } from "./hero-actions";
import { HeroCards, type HeroCard } from "./hero-cards";
import { HeroCompare } from "./hero-compare";
import { HeroPhoto } from "./hero-photo";
import { LitRoom } from "./lit-room";
import { useLamp } from "./use-lamp";
import { useShine } from "./use-shine";

import "./room.css";

export function HomeHero({ cards }: { cards: HeroCard[] }) {
  const rootRef = useRef<HTMLElement>(null);
  useLamp(rootRef);
  useShine(rootRef);
  // Fuera de pantalla el recorrido se detiene, y la barra recupera su vidrio (ver room.css).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const watcher = new IntersectionObserver(([entry]) => root.toggleAttribute("data-away", !entry.isIntersecting));
    watcher.observe(root);
    return () => watcher.disconnect();
  }, []);
  const delay = (value: string) => ({ "--delay": value }) as CSSProperties;

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.home}
      tabIndex={-1}
      aria-labelledby="home-hero-title"
      className="hp-room relative isolate flex min-h-[100svh] flex-col overflow-hidden text-[#062112] outline-none"
    >
      <LitRoom>
        <HeroPhoto />
      </LitRoom>

      {/* En horizontal: titular sobre el fondo limpio de la foto y accesos abajo. */}
      <div className="hm-layout">
        <div className="hp-copy hm-copy">
          <h1 id="home-hero-title" className="hp-title hm-title font-heading">
            {heroContent.title}
          </h1>
          <p data-soft style={delay("0.25s")} className="hm-lead">
            Diagnóstico personalizado y tratamientos profesionales en Granada, Meta.
          </p>
          <div data-soft style={delay("0.38s")} className="hp-actions">
            <HeroActions bookingLabel={heroContent.primaryAction} />
          </div>
        </div>

        <div data-soft style={delay("0.5s")} className="hm-foot">
          <HeroCompare rootRef={rootRef} />
          <HeroCards cards={cards} />
          <p className="hm-note">Imagen ilustrativa</p>
        </div>
      </div>
    </section>
  );
}
