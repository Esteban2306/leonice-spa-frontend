"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { activeStep, reveal, stepPosition } from "./ritual-progress";
import { RitualTitle } from "./ritual-title";
import { useSectionMotion } from "./use-section-motion";

import "./ritual.css";

// Solo lo que se puede sostener: se omiten certificaciones y fotos de antes y después.
const STEPS = [
  { id: "diagnostico", title: "Diagnóstico personalizado", description: "Antes de tocar tu cabello lo observamos: cuero cabelludo, fibra e historial. El plan nace de lo que necesitas hoy." },
  { id: "explicacion", title: "Te explicamos cada paso", description: "Sabes qué te vamos a hacer, para qué sirve y cómo cuidar el resultado." },
  { id: "confort", title: "Confort y calma", description: "Una cabina cálida, pensada para que desconectes mientras trabajamos tu cabello sin prisa." },
  { id: "productos", title: "Productos profesionales", description: "Elegimos cada producto según lo que tu cabello necesita, en cabina y en casa." },
];

const DIAGNOSIS_PHOTO = "/ritual/diagnostico.webp";
// Video del vapor en cabina, propio del spa (720 × 1280), en bucle de ida y vuelta.
const EXPLAIN_VIDEO = { src: "/ritual/explicacion.mp4", poster: "/ritual/explicacion.jpg" };
// Lavado en el lavacabezas, propio del spa (576 × 1024).
const CALM_VIDEO = { src: "/ritual/calma.mp4", poster: "/ritual/calma.jpg" };
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (notify: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

export interface RitualProduct {
  id: string;
  name: string;
  href: string;
  image: string;
}

interface RitualProps {
  products: RitualProduct[];
}

function Clip({ src, poster, label, playing }: { src: string; poster?: string; label: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(false);
  if (playing && !wanted) setWanted(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (playing) void node.play().catch(() => {});
    else node.pause();
  }, [playing, wanted]);

  return (
    <video
      ref={ref}
      src={wanted ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      className="h-full w-full object-cover"
    />
  );
}

/** La imagen propia de cada paso. */
function Scene({ index, products, playing }: RitualProps & { index: number; playing: boolean }) {
  if (index === 0) {
    return (
      <Image
        src={DIAGNOSIS_PHOTO}
        alt="Revisión del cuero cabelludo con una microcámara conectada a una tableta"
        fill
        unoptimized
        sizes="(min-width: 64rem) 22.5rem, 70vw"
        className="object-cover"
      />
    );
  }
  if (index === 3) {
    return (
      <ul className="rt-shelf">
        {products.slice(0, 3).map((product) => (
          <li key={product.id} data-product={product.id} className="rt-bottle">
            <Link href={product.href} tabIndex={playing ? undefined : -1} aria-label={`Ver ${product.name}`}>
              <Image src={product.image} alt="" fill sizes="12rem" className="object-contain object-bottom" />
            </Link>
          </li>
        ))}
      </ul>
    );
  }
  if (index === 1) {
    return <Clip {...EXPLAIN_VIDEO} label="Tratamiento con vapor en la cabina del spa" playing={playing} />;
  }
  return <Clip {...CALM_VIDEO} label="Lavado de cabello en el lavacabezas del spa" playing={playing} />;
}

export function HomeRitual(props: RitualProps) {
  const rootRef = useSectionMotion<HTMLElement>();
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);

  // Las fotos de la sección se piden y se decodifican una pantalla antes de llegar, para que
  // aparezcan ya listas en lugar de cargarse delante de la persona.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        root.querySelectorAll("img").forEach((image) => {
          image.loading = "eager";
          void image.decode().catch(() => {});
        });
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [rootRef]);

  // El scroll escribe el avance en variables CSS; React solo se entera al cambiar de paso.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const box = track.getBoundingClientRect();
      const position = stepPosition(box.top, box.height, window.innerHeight, STEPS.length);
      const shown = STEPS.map((_, index) => reveal(position, index));
      shown.forEach((value, index) => {
        const next = value.toFixed(2);
        // Solo se escribe lo que cambió: cada escritura repinta una máscara.
        if (track.style.getPropertyValue(`--r${index}`) !== next) track.style.setProperty(`--r${index}`, next);
      });
      // Las capas que aún no entran o ya salieron no se pintan.
      track.querySelectorAll<HTMLElement>("[data-layer]").forEach((layer, index) => {
        layer.style.visibility = shown[index] <= 0 || (shown[index + 1] ?? 0) >= 1 ? "hidden" : "";
      });
      track.style.setProperty("--thread", Math.min(1, Math.max(0, position / STEPS.length)).toFixed(4));
      setActive(activeStep(position, STEPS.length));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const observer = new IntersectionObserver(([entry]) => {
      setSeen(entry.isIntersecting);
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        schedule();
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        schedule();
      }
    });
    observer.observe(track);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reduced]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const box = track.getBoundingClientRect();
    const travel = box.height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + box.top + (travel * (index + 0.7)) / STEPS.length, behavior: "smooth" });
  };

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.why}
      tabIndex={-1}
      aria-labelledby="home-why-title"
      className="relative bg-[#FDF8F1] pt-20 outline-none sm:pt-28"
    >
      <RitualTitle id="home-why-title" />

      {reduced ? (
        // Sin movimiento: cada paso con su imagen completa, uno debajo del otro.
        <ol className="mx-auto grid max-w-[1100px] gap-16 px-5 py-16 sm:grid-cols-2 sm:px-8">
          {STEPS.map((step, index) => (
            <li key={step.id} className="flex flex-col items-center gap-4 text-center">
              <div className="rt-still">
                <Scene {...props} index={index} playing={false} />
              </div>
              <h3 className="font-heading text-3xl">{step.title}</h3>
              <p className="max-w-[44ch] text-lg leading-relaxed">{step.description}</p>
            </li>
          ))}
        </ol>
      ) : (
        <div ref={trackRef} className="rt-track">
          <div className="rt-stage">
            <ol className="rt-steps">
              {STEPS.map((step, index) => (
                <li key={step.id} className="rt-step" data-active={index === active || undefined} data-done={index < active || undefined}>
                  <button type="button" onClick={() => goTo(index)} aria-current={index === active ? "step" : undefined} className="rt-step-title">
                    {step.title}
                  </button>
                  <p className="rt-step-text">
                    <span>{step.description}</span>
                  </p>
                </li>
              ))}
            </ol>

            <div className="rt-ghost">
              <div className="rt-veil">
                {STEPS.map((step, index) => (
                  <div key={step.id} className="rt-layer" data-layer={index} data-active={index === active || undefined} aria-hidden={index === active ? undefined : true}>
                    <Scene {...props} index={index} playing={seen && index === active} />
                  </div>
                ))}
              </div>
              {/* La luz que cruza en diagonal y hace el cambio. */}
              <span aria-hidden="true" className="rt-light">
                {STEPS.map((step, index) => (
                  <span key={step.id} className="rt-beam" data-beam={index} />
                ))}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
