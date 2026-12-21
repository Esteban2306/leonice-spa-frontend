"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { ChevronDown, ChevronUp, Pause, Play } from "lucide-react";

import { formatDuration, formatThousandsCop } from "@/src/features/landing/lib/format";
import { cloudinaryDelivery, cloudinaryVideo, videoPoster } from "@/src/lib/images/cloudinary-loader";
import { offsetOf, REACH, spreadMedia } from "./rotation";

export interface PanelItem {
  id: string;
  name: string;
  href: string;
  priceFromThousands: number;
  durationMinutes: number;
  /** Medios reales del tratamiento; sin ellos el panel muestra precio y duración. */
  video: { url: string; posterUrl: string | null } | null;
  image: string | null;
}

const EVERY_MS = 4200;
const MEDIA_WIDTH = 480;

/** Copia liviana para el panel: pocos segundos en bucle, calidad económica y ancho justo. */
const panelVideo = (url: string) =>
  cloudinaryVideo(url, window.innerWidth < 640 ? 320 : MEDIA_WIDTH).replace("q_auto", "q_auto:eco,du_8");

const subscribeLoad = (notify: () => void) => {
  window.addEventListener("load", notify, { once: true });
  return () => window.removeEventListener("load", notify);
};
// El video no compite con la primera carga ni se baja si la persona pidió ahorrar datos.
const canStream = () =>
  document.readyState === "complete" &&
  !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;


function Media({ item, playing }: { item: PanelItem; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  // El video se pide solo cuando va a reproducirse y la página ya cargó; antes basta el cartel.
  const ready = useSyncExternalStore(subscribeLoad, canStream, () => false);
  const [wanted, setWanted] = useState(false);
  if (playing && ready && !wanted) setWanted(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (playing) void node.play().catch(() => {});
    else node.pause();
  }, [playing, wanted]);

  if (item.video) {
    return (
      <video
        ref={ref}
        src={wanted ? panelVideo(item.video.url) : undefined}
        // La foto del tratamiento, si existe, es la portada; si no, un fotograma del video.
        poster={item.image ? cloudinaryDelivery(item.image, MEDIA_WIDTH) : videoPoster(item.video.url, item.video.posterUrl, MEDIA_WIDTH)}
        muted
        loop
        playsInline
        preload="none"
        className="h-full w-full object-cover"
      />
    );
  }
  if (item.image) {
    return <Image src={item.image} alt="" fill sizes="(min-width: 64rem) 19rem, 30vw" className="object-cover" />;
  }
  return (
    <span className="hp-blank">
      {item.priceFromThousands > 0 && (
        <>
          <span className="text-xs font-bold sm:text-sm">Desde</span>
          <span className="font-heading text-[clamp(1.05rem,2.2vw,2.1rem)] leading-none">
            {formatThousandsCop(item.priceFromThousands)}
          </span>
        </>
      )}
      {item.durationMinutes > 0 && <span className="text-xs font-bold sm:text-sm">{formatDuration(item.durationMinutes)}</span>}
    </span>
  );
}

/**
 * Disco de lado, en diagonal: el procedimiento del frente es grande y los demás se van
 * hacia atrás, uno arriba a la derecha y otro abajo a la izquierda. Pasa por todos.
 */
export function MediaPanels({ items, paused, onTogglePause }: { items: PanelItem[]; paused: boolean; onTogglePause: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const [position, setPosition] = useState(0);
  const order = spreadMedia(items, (item) => Boolean(item.video ?? item.image));
  const total = order.length;

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (total < 2 || paused || held || !seen) return;
    const timer = window.setTimeout(() => setPosition((value) => value + 1), EVERY_MS);
    return () => window.clearTimeout(timer);
  }, [total, paused, held, seen, position]);

  if (!total) return null;

  const release = (event: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // Solo deslizar de lado: el gesto vertical sigue siendo el scroll de la página.
    if (Math.abs(dx) <= 40 || Math.abs(dx) <= Math.abs(dy)) return;
    swiped.current = true;
    setPosition((value) => value + (dx > 0 ? -1 : 1));
  };

  return (
    <div
      className="hp-panels"
      data-paused={paused || undefined}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div
        ref={stageRef}
        role="group"
        aria-roledescription="carrusel"
        aria-label="Procedimientos del spa"
        className="hp-disc"
        onPointerDown={(event) => {
          swiped.current = false;
          swipe.current = { x: event.clientX, y: event.clientY };
        }}
        // Un arrastre con el mouse no debe terminar abriendo el tratamiento.
        // Tampoco puede llegar a la tarjeta: ya cambió de puesto y desharía el giro.
        onClickCapture={(event) => {
          if (!swiped.current) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        onPointerUp={release}
        onPointerCancel={() => (swipe.current = null)}
      >
        {order.map((item, index) => {
          const offset = offsetOf(index, position, total);
          if (Math.abs(offset) > REACH) return null;
          const front = offset === 0;
          return (
            <Link
              key={`${item.id}-${index}`}
              href={item.href}
              draggable={false}
              className="hp-card"
              data-offset={offset}
              style={{ "--delay": `${(index % 3) * -1.1}s` } as CSSProperties}
              tabIndex={front ? undefined : -1}
              aria-hidden={front ? undefined : true}
              // Tocar uno de atrás lo trae al frente; el del frente abre el tratamiento.
              onClick={(event) => {
                if (front) return;
                event.preventDefault();
                setPosition((value) => value + offset);
              }}
            >
              <span aria-hidden="true" className="hp-cast" />
              <span aria-hidden="true" className="hp-glow" />
              <span aria-hidden="true" className="hp-sky">
                <span className="hp-light" />
                <span className="hp-shell">
                  <span className={item.video || item.image ? "hp-media" : "hp-media hp-media-bare"}>
                    <Media item={item} playing={front && seen && !paused} />
                  </span>
                  <span className="hp-veil" />
                </span>
              </span>
              <span className="hp-panel-name">{item.name}</span>
            </Link>
          );
        })}
      </div>
      <div className="hp-controls">
        <button type="button" aria-label="Procedimiento anterior" onClick={() => setPosition((value) => value - 1)} className="hp-pause">
          <ChevronUp className="size-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={onTogglePause} className="hp-pause">
          {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
          {paused ? "Reproducir" : "Pausar"}
        </button>
        <button type="button" aria-label="Procedimiento siguiente" onClick={() => setPosition((value) => value + 1)} className="hp-pause">
          <ChevronDown className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
