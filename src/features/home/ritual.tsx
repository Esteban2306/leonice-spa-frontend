"use client";

import { ArrowUpRight } from "lucide-react";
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
  { id: "diagnostico", word: "Observamos", title: "Miramos lo que el espejo no muestra", description: "Con microcámara revisamos cuero cabelludo y fibra, y preguntamos por tu historial. De ahí sale tu plan.", detail: { src: "/ritual/detalle-pantalla.webp", width: 400, height: 300, alt: "Pantalla con el cuero cabelludo y la raíz del cabello ampliados", caption: "Así se ve en la pantalla" } },
  { id: "explicacion", word: "Explicamos", title: "Sabes qué te haremos antes de empezar", description: "Qué vamos a usar, para qué sirve y cómo cuidar el resultado en casa.", detail: { src: "/ritual/detalle-maquina.webp", width: 960, height: 720, alt: "Equipo de vapor con luz roja durante un tratamiento en cabina", caption: "El equipo de vapor, en nuestra cabina" } },
  { id: "confort", word: "Relajamos", title: "Un rato para no hacer nada", description: "Lavacabezas, vapor tibio y una cabina cálida. Trabajamos tu cabello sin prisa.", detail: null },
  { id: "productos", word: "Cuidamos", title: "El cuidado sigue en tu casa", description: "Elegimos cada producto según lo que tu cabello necesita, en cabina y para llevar.", detail: null },
];

// Tamaño real y punto de encuadre (la microcámara) de la foto del diagnóstico.
const DIAGNOSIS_PHOTO = { src: "/ritual/diagnostico-camara.webp", width: 1024, height: 1260, x: 0.38, y: 0.45 };
// Más aumento que este ya se vería blando en pantallas grandes.
const LENS_ZOOM = 1.8;
// El mismo corte que en ritual.css: desde aquí se ve la columna del detalle.
const WIDE = "(min-width: 64rem)";
const subscribeWide = (notify: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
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

export interface RitualLink {
  id: string;
  name: string;
  href: string;
}

interface RitualProps {
  products: RitualProduct[];
  treatments: RitualLink[];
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

/** La foto del diagnóstico con una lupa: donde pasa el mouse se ve de cerca. */
function Diagnosis() {
  const lensRef = useRef<HTMLSpanElement>(null);
  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    const lens = lensRef.current;
    if (!lens || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    // Se lee antes de escribir; el centro se mide por dentro del borde.
    const half = lens.clientWidth / 2;
    // La foto cubre el marco y sobra por un lado: la lupa parte de ese mismo encuadre.
    const cover = Math.max(box.width / DIAGNOSIS_PHOTO.width, box.height / DIAGNOSIS_PHOTO.height);
    const shownWidth = DIAGNOSIS_PHOTO.width * cover;
    const shownHeight = DIAGNOSIS_PHOTO.height * cover;
    const offsetX = (box.width - shownWidth) * DIAGNOSIS_PHOTO.x;
    const offsetY = (box.height - shownHeight) * DIAGNOSIS_PHOTO.y;
    lens.style.left = `${x * 100}%`;
    lens.style.top = `${y * 100}%`;
    // La foto ampliada se corre para que bajo el centro de la lupa quede ese mismo punto.
    lens.style.backgroundSize = `${shownWidth * LENS_ZOOM}px ${shownHeight * LENS_ZOOM}px`;
    lens.style.backgroundPosition = `${half - (x * box.width - offsetX) * LENS_ZOOM}px ${half - (y * box.height - offsetY) * LENS_ZOOM}px`;
    lens.dataset.ready = "";
  };

  return (
    <div className="rt-diagnosis" onPointerEnter={follow} onPointerMove={follow}>
      <Image
        src={DIAGNOSIS_PHOTO.src}
        alt="Revisión del cuero cabelludo con una microcámara"
        fill
        unoptimized
        sizes="(min-width: 64rem) 25rem, 70vw"
        className="object-cover"
        style={{ objectPosition: `${DIAGNOSIS_PHOTO.x * 100}% ${DIAGNOSIS_PHOTO.y * 100}%` }}
      />
      {/* En celular no hay columna de detalle: la pantalla va sobre la foto. */}
      <Image src={STEPS[0].detail!.src} alt={STEPS[0].detail!.alt} width={400} height={300} unoptimized className="rt-inset" />
      <span ref={lensRef} aria-hidden="true" className="rt-loupe" style={{ backgroundImage: `url(${DIAGNOSIS_PHOTO.src})` }} />
    </div>
  );
}

/** Lista de enlaces que acompaña un paso. */
function Picks({ label, links, playing }: { label: string; links: RitualLink[]; playing: boolean }) {
  if (links.length === 0) return null;
  return (
    <div className="rt-picks">
      <p>{label}</p>
      <ul>
        {links.map((link) => (
          <li key={link.id}>
            <Link href={link.href} tabIndex={playing ? undefined : -1}>
              {link.name}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** El detalle que acompaña a cada paso: una imagen, los tratamientos o los productos. */
function Detail({ index, products, treatments, playing }: RitualProps & { index: number; playing: boolean }) {
  const { id, detail } = STEPS[index];
  if (!detail) {
    return id === "confort" ? (
      <Picks label="Los más populares:" links={treatments} playing={playing} />
    ) : (
      <Picks label="Para seguir en casa:" links={products.slice(0, 3)} playing={playing} />
    );
  }
  return (
    <figure className="rt-detail" data-wide={detail.width > detail.height || undefined}>
      <Image src={detail.src} alt={detail.alt} width={detail.width} height={detail.height} unoptimized />
      <figcaption>{detail.caption}</figcaption>
    </figure>
  );
}

/** La imagen propia de cada paso. */
function Scene({ index, products, treatments, playing, wide = false }: RitualProps & { index: number; playing: boolean; wide?: boolean }) {
  if (index === 0) {
    return <Diagnosis />;
  }

  if (index === 3) {
    return (
      <ul className="rt-shelf" aria-hidden={wide || undefined}>
        {products.slice(0, 3).map((product) => (
          <li key={product.id} data-product={product.id} className="rt-bottle">
            <Link href={product.href} tabIndex={playing && !wide ? undefined : -1} aria-label={`Ver ${product.name}`}>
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
  return (
    <>
      <Clip {...CALM_VIDEO} label="Lavado de cabello en el lavacabezas del spa" playing={playing} />
      {/* En celular no hay columna de detalle: los tratamientos van sobre el video. */}
      <ul className="rt-chips" aria-hidden={wide || undefined}>
        {treatments.map((treatment) => (
          <li key={treatment.id}>
            <Link href={treatment.href} tabIndex={playing && !wide ? undefined : -1}>
              {treatment.name}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function HomeRitual(props: RitualProps) {
  const rootRef = useSectionMotion<HTMLElement>();
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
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
          // La columna del detalle no existe en celular: no se descarga.
          if (image.closest(".rt-side") && !window.matchMedia(WIDE).matches) return;
          image.loading = "eager";
          void image.decode().catch(() => {});
        });
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [rootRef]);

  // El scroll escribe el avance en variables CSS de cada capa; React solo se entera al cambiar de paso.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return;
    let frame = 0;
    let layers = [...track.querySelectorAll<HTMLElement>("[data-layer]")];
    let beams = [...track.querySelectorAll<HTMLElement>("[data-beam]")];
    // Cada avance se escribe en el elemento que lo usa y no en la pista: una variable CSS escrita
    // en el contenedor obliga al navegador a recalcular el estilo de todo lo que hay dentro, en cada cuadro.
    const write = (node: HTMLElement, name: string, value: string) => {
      // Solo se escribe lo que cambió: cada escritura repinta una máscara.
      if (node.style.getPropertyValue(name) !== value) node.style.setProperty(name, value);
    };
    const paint = () => {
      frame = 0;
      if (layers.some((layer) => !layer.isConnected)) {
        layers = [...track.querySelectorAll<HTMLElement>("[data-layer]")];
        beams = [...track.querySelectorAll<HTMLElement>("[data-beam]")];
      }
      const box = track.getBoundingClientRect();
      const position = stepPosition(box.top, box.height, window.innerHeight, STEPS.length);
      const shown = STEPS.map((_, index) => reveal(position, index));
      layers.forEach((layer, index) => {
        write(layer, "--in", shown[index].toFixed(2));
        // Las capas que aún no entran o ya salieron no se pintan.
        layer.style.visibility = shown[index] <= 0 || (shown[index + 1] ?? 0) >= 1 ? "hidden" : "";
      });
      beams.forEach((beam, index) => write(beam, "--r", shown[index + 1].toFixed(2)));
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
      className="relative bg-[#FDF8F1] pt-16 outline-none sm:pt-24"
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
              <h3 className="font-heading text-3xl text-balance">{step.title}</h3>
              <p className="max-w-[44ch] text-lg leading-relaxed">{step.description}</p>
              <Detail {...props} index={index} playing />
            </li>
          ))}
        </ol>
      ) : (
        <div ref={trackRef} className="rt-track">
          <div className="rt-stage">
            {/* La palabra del momento, enorme, detrás de todo. */}
            <div aria-hidden="true" className="rt-words">
              {STEPS.map((step, index) => (
                <span key={step.id} data-active={index === active || undefined} data-done={index < active || undefined}>
                  {step.word}
                </span>
              ))}
            </div>

            <ol className="rt-nav" aria-label="Momentos de la cita">
              {STEPS.map((step, index) => (
                <li key={step.id} data-active={index === active || undefined} data-done={index < active || undefined}>
                  <button type="button" onClick={() => goTo(index)} aria-current={index === active ? "step" : undefined}>
                    {step.word}
                  </button>
                </li>
              ))}
            </ol>

            <div className="rt-copy">
              {STEPS.map((step, index) => (
                <div key={step.id} className="rt-text" data-active={index === active || undefined} data-done={index < active || undefined}>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>

            <div className="rt-ghost">
              <div className="rt-veil">
                {STEPS.map((step, index) => (
                  <div key={step.id} className="rt-layer" data-layer={index} data-active={index === active || undefined} aria-hidden={index === active ? undefined : true}>
                    <Scene {...props} index={index} playing={seen && index === active} wide={wide} />
                  </div>
                ))}
              </div>
              {/* El filo de luz que hace el cambio. */}
              <span aria-hidden="true" className="rt-light">
                {STEPS.slice(1).map((step, index) => (
                  <span key={step.id} className="rt-beam" data-beam={index + 1} />
                ))}
              </span>
            </div>

            <div className="rt-side">
              {STEPS.map((step, index) => (
                <div key={step.id} className="rt-aside" data-active={index === active || undefined} aria-hidden={index === active ? undefined : true} inert={index !== active}>
                  <Detail {...props} index={index} playing={index === active} />
                </div>
              ))}
            </div>

          </div>
        </div>
      )}
    </section>
  );
}
