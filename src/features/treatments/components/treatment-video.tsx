"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Pause, Play, Video, Volume2, VolumeX } from "lucide-react";

import { allowedImageUrl } from "@/src/features/landing/lib/allowed-image";
import { cloudinaryCover } from "@/src/lib/images/cloudinary-loader";
import { treatmentAlt } from "@/src/lib/images/alt-text";
import { useLazyVideo } from "@/src/lib/images/use-lazy-video";

type VideoMode = "cover" | "card";

interface TreatmentVideoProps {
  videoUrl: string | null;
  posterUrl: string | null;
  /** Foto que se ve en reposo en las tarjetas; el video entra al pasar el mouse. */
  coverUrl?: string | null;
  title: string;
  /** Frase que describe el tratamiento: acompaña al nombre en el texto alternativo. */
  description?: string | null;
  mode?: VideoMode;
  stepTitles?: string[];
  stepCount?: number;
  playing?: boolean;
  className?: string;
}

// Una tarjeta mide como mucho ~22rem de ancho; en celular ocupa casi toda la pantalla.
const COVER_SIZES = "(min-width: 28rem) 22rem, 100vw";
// Los pies de la foto son lo más importante (el cabello): el recorte sobra más por abajo.
const COVER_POSITION = "object-[50%_25%]";
const VISIBLE_RATIO = 0.55;
const CARD_VISIBLE_RATIO = 0.6;

function positioned(className: string) {
  return /(^|\s)(absolute|fixed)(\s|$)/.test(className) ? className : `relative ${className}`;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canHover() {
  return window.matchMedia("(hover: hover)").matches;
}

function stopAtCover(video: HTMLVideoElement) {
  video.pause();
  try {
    video.currentTime = 0;
  } catch {
    // The video has no loaded data yet, so it is already at the start.
  }
}

export function TreatmentVideo({
  videoUrl,
  posterUrl,
  coverUrl,
  title,
  description,
  mode = "cover",
  stepTitles = [],
  stepCount,
  playing,
  className = "",
}: TreatmentVideoProps) {
  const cover = mode === "card" ? allowedImageUrl(coverUrl) : null;
  const alt = treatmentAlt(title, description);
  if (!videoUrl && cover) {
    return <CoverOnly src={cover} alt={alt} className={className} />;
  }
  if (!videoUrl) {
    return (
      <VideoPending
        title={title}
        mode={mode}
        stepTitles={stepTitles}
        stepCount={stepCount ?? stepTitles.length}
        className={className}
      />
    );
  }
  return (
    <VideoPlayer
      videoUrl={videoUrl}
      posterUrl={posterUrl}
      cover={cover}
      alt={alt}
      mode={mode}
      stepTitles={stepTitles}
      playing={playing}
      className={className}
    />
  );
}

function VideoPlayer({
  videoUrl,
  posterUrl,
  cover,
  alt,
  mode,
  stepTitles,
  playing,
  className,
}: {
  videoUrl: string;
  posterUrl: string | null;
  cover: string | null;
  alt: string;
  mode: VideoMode;
  stepTitles: string[];
  playing?: boolean;
  className: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showsFrames, setShowsFrames] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const delivery = useLazyVideo(videoRef, videoUrl, posterUrl);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !delivery.src || mode !== "cover" || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= VISIBLE_RATIO && !userPaused) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: [0, VISIBLE_RATIO, 1] },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [mode, userPaused, delivery.src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !delivery.src || mode !== "card") return;
    if (prefersReducedMotion() || !canHover()) return;
    if (playing) void video.play().catch(() => {});
    else stopAtCover(video);
  }, [mode, playing, delivery.src]);

  // Touch screens have no hover: the video plays while the card is in view and returns to the cover when it leaves.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !delivery.src || mode !== "card") return;
    if (prefersReducedMotion() || canHover()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= CARD_VISIBLE_RATIO) void video.play().catch(() => {});
        else stopAtCover(video);
      },
      { threshold: [0, CARD_VISIBLE_RATIO, 1] },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      stopAtCover(video);
    };
  }, [mode, delivery.src]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      void video.play().catch(() => {});
    } else {
      setUserPaused(true);
      video.pause();
    }
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const fullscreen = () => {
    const node = frameRef.current;
    if (node?.requestFullscreen) void node.requestFullscreen().catch(() => {});
  };

  return (
    <div ref={frameRef} className={`treatment-video group/video overflow-hidden bg-[#0B2C1A] ${positioned(className)}`}>
      <video
        ref={videoRef}
        src={delivery.src}
        poster={cover ? undefined : delivery.poster}
        muted
        loop
        playsInline
        preload={mode === "card" ? "none" : "metadata"}
        aria-label={`Video del procedimiento: ${alt.replace(/^Tratamiento: /, "")}`}
        onPlay={() => setIsPlaying(true)}
        onPlaying={() => setShowsFrames(true)}
        onPause={() => {
          setIsPlaying(false);
          setShowsFrames(false);
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          if (video.duration) setProgress(video.currentTime / video.duration);
        }}
        className="absolute inset-0 size-full object-cover"
      />
      {mode === "card" && cover && (
        <CoverImage
          src={cover}
          alt=""
          className={`pointer-events-none transition-opacity duration-300 ${showsFrames ? "opacity-0" : "opacity-100"}`}
        />
      )}
      {mode === "card" && !cover && delivery.poster && (
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url("${delivery.poster}")` }}
          className={`pointer-events-none absolute inset-0 bg-cover bg-center transition-opacity duration-300 ${
            showsFrames ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#062112]/70 to-transparent"
      />
      {mode === "cover" && stepTitles.length > 0 && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#062112]/85 via-[#062112]/45 to-transparent"
          />
          <StepSequence
            steps={stepTitles}
            className="pointer-events-none absolute bottom-[4.5rem] left-4 right-4"
          />
        </>
      )}
      {mode === "cover" && (
        <div className="absolute inset-x-4 bottom-4 flex items-center gap-2">
          <VideoControl label={isPlaying ? "Pausar video" : "Reproducir video"} onClick={toggle}>
            {isPlaying ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
          </VideoControl>
          <VideoControl label={muted ? "Activar sonido" : "Silenciar"} onClick={toggleSound}>
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </VideoControl>
          <div className="mx-2 h-[2px] flex-1 overflow-hidden rounded-full bg-[#F2EBDB]/25">
            <div
              className="h-full origin-left rounded-full bg-[#E0BC87]"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
          <VideoControl label="Ver en pantalla completa" onClick={fullscreen}>
            <Maximize2 className="size-4" />
          </VideoControl>
        </div>
      )}
    </div>
  );
}

/** Foto de portada a 9:16, con srcset: cada pantalla baja solo el ancho que usa. */
function CoverImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const cover = cloudinaryCover(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- el srcset lo arma cloudinaryCover con los mismos anchos del loader
    <img
      src={cover.src}
      srcSet={cover.srcSet}
      sizes={COVER_SIZES}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`absolute inset-0 size-full object-cover ${COVER_POSITION} ${className}`}
    />
  );
}

function CoverOnly({ src, alt, className }: { src: string; alt: string; className: string }) {
  return (
    <div className={`overflow-hidden bg-[#0B2C1A] ${positioned(className)}`}>
      <CoverImage src={src} alt={alt} />
    </div>
  );
}

function VideoControl({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-[#F2EBDB]/15 text-[#F2EBDB] backdrop-blur-md transition-colors duration-300 hover:bg-[#F2EBDB] hover:text-[#062112] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BC87]"
    >
      {children}
    </button>
  );
}

function VideoPending({
  title,
  mode,
  stepTitles,
  stepCount,
  className,
}: {
  title: string;
  mode: VideoMode;
  stepTitles: string[];
  stepCount: number;
  className: string;
}) {
  return (
    <div
      role="img"
      aria-label={`Video del procedimiento de ${title} en preparación`}
      className={`media-empty block overflow-hidden ${positioned(className)}`}
      data-tone="dark"
    >
      <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-dashed border-[#E0BC87]/50 px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#E0BC87]/85">
          <Video className="size-3.5" aria-hidden="true" />
          Video en preparación
        </span>
        {mode === "card" && stepCount > 0 && (
          <span className="font-heading text-[clamp(1.5rem,2.2vw,2rem)] leading-tight text-[#F2EBDB]/90">
            {stepCount} {stepCount === 1 ? "paso" : "pasos"} de cuidado
          </span>
        )}
        {mode === "cover" && stepTitles.length > 0 && <StepSequence steps={stepTitles} />}
      </div>
    </div>
  );
}

const MAX_SEQUENCE_STEPS = 8;
const STEP_SECONDS = 1.4;

/** Los pasos del procedimiento se iluminan uno a uno, en bucle; se ven con o sin video. */
function StepSequence({ steps, className = "" }: { steps: string[]; className?: string }) {
  const visible = steps.slice(0, MAX_SEQUENCE_STEPS);
  return (
    <ol className={`flex flex-col gap-1.5 ${className}`}>
      {visible.map((step, index) => (
        <li
          key={`${index}-${step}`}
          className="video-pending-step flex items-baseline gap-3 font-sans text-sm text-[#F2EBDB]/90 [text-shadow:0_1px_6px_rgb(6_33_18/0.7)]"
          style={{
            animationDelay: `${index * STEP_SECONDS}s`,
            animationDuration: `${visible.length * STEP_SECONDS}s`,
          }}
        >
          <span className="w-5 shrink-0 text-right font-bold tabular-nums text-[#E0BC87]">{index + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  );
}
