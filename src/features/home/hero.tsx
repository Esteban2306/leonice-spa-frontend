"use client";

import { useRef, type CSSProperties } from "react";

import { heroContent } from "@/src/features/landing/content/landing-content";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { HeroActions } from "./hero-actions";
import { LitRoom } from "./lit-room";
import { HairAtelier, type AtelierTreatment } from "./hair-atelier";
import { useLamp } from "./use-lamp";

import "./room.css";

interface HeroProps {
  treatments: AtelierTreatment[];
}

export function HomeHero({ treatments }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  useLamp(rootRef);
  const delay = (value: string) => ({ "--delay": value }) as CSSProperties;

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.home}
      tabIndex={-1}
      aria-labelledby="home-hero-title"
      className="hp-room relative isolate flex min-h-[100svh] flex-col overflow-hidden text-[#062112] outline-none"
    >
      <LitRoom />

      {/* En escritorio: titular y botones centrados a la izquierda, el mechón a la derecha. */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1760px] flex-1 flex-col items-center justify-center gap-2 px-7 pb-6 pt-[calc(var(--nav-height)+0.75rem)] sm:gap-9 sm:px-14 sm:pb-[clamp(5rem,12vh,9rem)] sm:pt-[calc(var(--nav-height)+2rem)] desk:grid desk:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] desk:content-center desk:items-center desk:gap-x-[clamp(2rem,3.5vw,4rem)] desk:pb-[2.5rem] desk:pt-[calc(var(--nav-height)+1rem)]">
        <div className="hp-copy flex flex-col items-center gap-3 text-center sm:gap-[clamp(1.1rem,3.4vh,2.25rem)]">
          <h1
            id="home-hero-title"
            className="hp-title max-w-[14ch] font-heading text-[clamp(2.7rem,9vw,4.4rem)] leading-[1.04] tracking-[-0.02em] text-balance desk:text-[clamp(2.8rem,min(4.6vw,10vh),5.6rem)]"
          >
            {heroContent.title}
          </h1>
          <p data-soft style={delay("0.25s")} className="max-w-[40ch] text-lg leading-relaxed text-[#0e2417] text-balance sm:text-xl">
            Diagnóstico personalizado y tratamientos profesionales en Granada, Meta.
          </p>
          <div data-soft style={delay("0.38s")} className="hp-actions">
            <HeroActions bookingLabel={heroContent.primaryAction} />
          </div>
        </div>

        <div data-soft style={delay("0.5s")} className="flex w-full min-w-0 justify-center">
          <HairAtelier treatments={treatments} />
        </div>
      </div>
    </section>
  );
}
