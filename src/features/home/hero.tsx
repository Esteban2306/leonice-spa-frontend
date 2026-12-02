"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

import { heroContent } from "@/src/features/landing/content/landing-content";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { HeroActions } from "./hero-actions";
import { LitRoom } from "./lit-room";
import { MediaPanels, type PanelItem } from "./media-panels";
import { useLamp } from "./use-lamp";

import "./room.css";

interface HeroProps {
  panels: PanelItem[];
}

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (notify: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

export function HomeHero({ panels }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  useLamp(rootRef);
  // Mientras el hero está a la vista, la barra usa fondo casi opaco (ver room.css).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const watcher = new IntersectionObserver(([entry]) => root.toggleAttribute("data-away", !entry.isIntersecting));
    watcher.observe(root);
    return () => watcher.disconnect();
  }, []);
  const delay = (value: string) => ({ "--delay": value }) as CSSProperties;
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => true);
  const [choice, setChoice] = useState<boolean | null>(null);
  const paused = choice ?? reduced;

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.home}
      tabIndex={-1}
      aria-labelledby="home-hero-title"
      className="hp-room relative isolate flex min-h-[100svh] flex-col overflow-hidden text-[#062112] outline-none"
    >
      <LitRoom />

      {/* En escritorio: titular y botones centrados a la izquierda, cilindros a la derecha. */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1760px] flex-1 flex-col items-center justify-center gap-6 px-7 pb-[4.5rem] pt-[calc(var(--nav-height)+1.75rem)] sm:gap-9 sm:px-14 sm:pb-[clamp(5rem,12vh,9rem)] sm:pt-[calc(var(--nav-height)+2rem)] desk:grid desk:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] desk:content-center desk:items-center desk:gap-x-[clamp(2rem,3.5vw,4rem)] desk:pb-[clamp(3rem,10vh,8rem)] desk:pt-[calc(var(--nav-height)+1.5rem)]">
        <div className="hp-copy flex flex-col items-center gap-4 text-center sm:gap-[clamp(1.1rem,3.4vh,2.25rem)]">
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
          <MediaPanels items={panels} paused={paused} onTogglePause={() => setChoice(!paused)} />
        </div>
      </div>
    </section>
  );
}
