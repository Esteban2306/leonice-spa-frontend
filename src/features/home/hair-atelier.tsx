"use client";

import Link from "next/link";
import { memo, useEffect, useId, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";

import { formatDuration, formatThousandsCop } from "@/src/features/landing/lib/format";
import { ToolArt, ToolIcon, type ToolId } from "./atelier-tools";
import { BOX, buildHair, type HairLook } from "./hair";

import "./hair-atelier.css";

export interface AtelierTreatment {
  id: string;
  name: string;
  href: string;
  priceFromThousands: number;
  durationMinutes: number;
}

// Cada herramienta se une a su servicio del catálogo; sin servicio, no se ofrece.
const TOOLS: { id: ToolId; label: string; match: RegExp | null }[] = [
  { id: "lens", label: "Diagnóstico", match: null },
  { id: "straight", label: "Alisado", match: /^alisado/i },
  { id: "hydrated", label: "Hidratación", match: /hidrata/i },
  { id: "cut", label: "Corte", match: /corte/i },
];

/** Tonos del cabello reseco (apagados) y del tratado (profundos). */
const DRY = ["#4b3322", "#654830", "#80603f", "#9b7a52"];
const CARED = ["#140905", "#24120a", "#3a1f10", "#56301a"];
/** Hasta dónde llega una pasada sola: queda a la vista el antes y el después. */
const REST = 0.66;
const TURN_MS = 5200;
// Los cientos de trazos se generan en el navegador: en el HTML pesarían más que la página.
const subscribeNever = () => () => {};
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (notify: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

// Cada estado se calcula una sola vez. En pantallas pequeñas, menos cabellos (más gruesos).
const cache = new Map<string, ReturnType<typeof buildHair>>();
function strandsFor(look: HairLook, count: number) {
  const key = `${look}-${count}`;
  const found = cache.get(key) ?? buildHair(look, count);
  cache.set(key, found);
  return found;
}

const Lock = memo(function Lock({ look, palette, shine }: { look: HairLook; palette: string[]; shine: number }) {
  const gloss = useId();
  // Lock solo se monta en el navegador, así que medir la ventana aquí es seguro.
  const small = window.innerWidth < 640;
  const strands = strandsFor(look, small ? 320 : 520);
  const lights = strandsFor(look, 110).filter((_, index) => index % 2 === 0);
  const weight = small ? 1.8 : 1.45;
  return (
    <svg viewBox={`0 0 ${BOX.width} ${BOX.height}`} fill="none" strokeLinecap="round" aria-hidden="true" className="ha-hair">
      <defs>
        {/* Las dos bandas de brillo que tiene un cabello sano. */}
        <linearGradient id={gloss} gradientUnits="userSpaceOnUse" x1="0" y1="44" x2="0" y2="480">
          <stop offset="0.04" stopColor="#f3d3a0" stopOpacity="0" />
          <stop offset="0.24" stopColor="#f3d3a0" />
          <stop offset="0.42" stopColor="#f3d3a0" stopOpacity="0" />
          <stop offset="0.6" stopColor="#e3ae70" stopOpacity="0" />
          <stop offset="0.74" stopColor="#e3ae70" />
          <stop offset="0.92" stopColor="#e3ae70" stopOpacity="0" />
        </linearGradient>
      </defs>
      {strands.map((strand, index) => (
        <path key={index} d={strand.d} stroke={palette[strand.shade]} strokeWidth={strand.width * weight} />
      ))}
      <g stroke={`url(#${gloss})`} opacity={shine}>
        {lights.map((strand, index) => (
          <path key={index} d={strand.d} strokeWidth={strand.width} />
        ))}
      </g>
    </svg>
  );
});

/**
 * Mesa de trabajo del hero: un mechón que se transforma al pasarle las herramientas del spa.
 * Antes y después son dos capas fijas y la herramienta solo mueve el recorte entre ambas.
 */
export function HairAtelier({ treatments }: { treatments: AtelierTreatment[] }) {
  const tools = TOOLS.map((tool) => ({ ...tool, treatment: tool.match ? treatments.find((item) => tool.match!.test(item.name)) : undefined })).filter(
    (tool) => !tool.match || tool.treatment,
  );
  const first = tools.find((tool) => tool.id === "straight") ?? tools[0];
  const [toolId, setToolId] = useState<ToolId>(first.id);
  const [touched, setTouched] = useState(false);
  const [paused, setPaused] = useState(false);
  // Con el puntero o el teclado encima, nada cambia solo: el enlace no puede moverse bajo el clic.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [seen, setSeen] = useState(false);
  const [turn, setTurn] = useState(0);
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const current = tools.find((tool) => tool.id === toolId) ?? first;

  const stageRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const position = useRef(0);
  const frame = useRef(0);
  const dragging = useRef(false);

  // Se escribe directo en una variable CSS: mover la herramienta no vuelve a renderizar.
  const place = (value: number) => {
    position.current = Math.min(1, Math.max(0, value));
    stageRef.current?.style.setProperty("--p", position.current.toFixed(4));
    const range = rangeRef.current;
    if (!range) return;
    const percent = Math.round(position.current * 100);
    range.value = String(percent);
    range.setAttribute("aria-valuetext", `${percent} % del mechón`);
  };
  const stop = () => cancelAnimationFrame(frame.current);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Cada herramienta nueva hace su pasada.
  useEffect(() => {
    // La lupa se detiene cerca de las puntas y las tijeras a la mitad: ahí se ve mejor.
    const target = toolId === "lens" ? 0.72 : toolId === "cut" ? 0.5 : REST;
    stop();
    if (reduced) {
      place(target);
      return;
    }
    place(0);
    let start = 0;
    const run = (time: number) => {
      start ||= time + 250;
      const t = Math.min(1, Math.max(0, time - start) / 1700);
      place(target * (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2));
      if (t < 1) frame.current = requestAnimationFrame(run);
    };
    frame.current = requestAnimationFrame(run);
    return stop;
  }, [toolId, reduced, turn]);

  // Mientras nadie la toca, las herramientas se van turnando.
  const auto = seen && !touched && !paused && !hovered && !focused && !reduced && tools.length > 1;
  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(() => {
      const index = tools.findIndex((tool) => tool.id === toolId);
      setToolId(tools[(index + 1) % tools.length].id);
    }, TURN_MS);
    return () => window.clearTimeout(timer);
  });

  const take = () => {
    setTouched(true);
    stop();
  };

  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" && !dragging.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    take();
    // Las tijeras cortan de lado a lado; las demás bajan por el mechón.
    place(toolId === "cut" ? (event.clientX - box.left) / box.width : (event.clientY - box.top) / box.height);
  };

  const cared: HairLook = toolId === "lens" ? "dry" : toolId;
  const treatment = current.treatment;

  return (
    <div
      className="ha"
      data-tool={toolId}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div
        ref={stageRef}
        className="ha-stage"
        onPointerMove={scrub}
        onPointerDown={(event) => {
          // En táctil solo se arrastra desde la herramienta: el resto sigue siendo scroll.
          if (!(event.target as Element).closest(".ha-tool")) return;
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          scrub(event);
        }}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <span aria-hidden="true" className="ha-halo" />
        {mounted && (
          <>
            <div className="ha-layer ha-before">
              <Lock look="dry" palette={DRY} shine={0} />
            </div>
            {toolId === "lens" ? (
              <div aria-hidden="true" className="ha-layer ha-zoom">
                <div>
                  <Lock look="dry" palette={DRY} shine={0} />
                </div>
              </div>
            ) : (
              <div className="ha-layer ha-after">
                <Lock key={cared} look={cared} palette={CARED} shine={toolId === "cut" ? 0.55 : 0.95} />
              </div>
            )}
          </>
        )}
        <span aria-hidden="true" className="ha-clip" />
        {toolId !== "lens" && <span aria-hidden="true" className="ha-edge" />}
        <div className="ha-track">
          <div className="ha-tool">
            <ToolArt tool={toolId} />
          </div>
        </div>
        <input
          ref={rangeRef}
          type="range"
          min={0}
          max={100}
          defaultValue={0}
          className="ha-range"
          aria-label={`Pasar la herramienta: ${current.label}`}
          onChange={(event) => {
            take();
            place(Number(event.target.value) / 100);
          }}
          // La herramienta baja por el mechón: la flecha hacia abajo debe avanzar.
          onKeyDown={(event) => {
            if (toolId === "cut" || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
            event.preventDefault();
            take();
            place(position.current + (event.key === "ArrowDown" ? 0.05 : -0.05));
          }}
        />
      </div>

      <div className="ha-tray" role="group" aria-label="Herramientas del spa">
        {tools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            aria-pressed={tool.id === toolId}
            className="ha-pick"
            onClick={() => {
              setTouched(true);
              setToolId(tool.id);
              setTurn((value) => value + 1);
            }}
          >
            <ToolIcon tool={tool.id} />
            <span>{tool.label}</span>
          </button>
        ))}
      </div>

      <div className="ha-foot">
        {treatment ? (
          <Link href={treatment.href} className="ha-link">
            <span>{treatment.name}</span>
            {treatment.priceFromThousands > 0 && <span>desde {formatThousandsCop(treatment.priceFromThousands)}</span>}
            {treatment.durationMinutes > 0 && <span>{formatDuration(treatment.durationMinutes)}</span>}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <p className="ha-link">Antes de tratar, observamos tu cabello</p>
        )}
        <span className="ha-note">Ilustración</span>
        {!reduced && !touched && (
          <button type="button" className="ha-pause" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Reanudar la demostración" : "Pausar la demostración"}>
            {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}
