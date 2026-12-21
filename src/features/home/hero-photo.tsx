import sizes from "./hero-sizes.json";

/** Modelo del hero: la misma toma con el cabello reseco y tratado, una encima de la otra. */
export function HeroPhoto() {
  return (
    <div className="hm-frame">
      <div className="hm-stage">
        <HeroLayer state="antes" />
        <div className="hm-after">
          <HeroLayer state="despues" />
          {/* El foco se mueve y la capa se mueve al revés: el brillo queda pegado al cabello. */}
          <div data-shine className="hm-shine">
            <picture data-shine-still>
              <source media={PORTRAIT} srcSet="/hero/modelo-brillo-movil.webp" />
              <img src="/hero/modelo-brillo.webp" alt="" draggable={false} decoding="async" />
            </picture>
          </div>
        </div>
        <div className="hm-line">
          <span />
        </div>
      </div>
      <div data-glow className="hm-sun" />
    </div>
  );
}

// Mismo corte que en room.css: en vertical se usa el recorte 4:5.
const PORTRAIT = "(max-aspect-ratio: 1/1)";

// <picture> y no next/image: son dos recortes distintos de la misma toma, ya optimizados.
function HeroLayer({ state }: { state: "antes" | "despues" }) {
  return (
    <picture>
      <source media={PORTRAIT} srcSet={`/hero/modelo-${state}-movil.webp`} />
      <img
        src={`/hero/modelo-${state}-grande.webp`}
        srcSet={`/hero/modelo-${state}-960.webp 960w, /hero/modelo-${state}-grande.webp ${sizes.large}w`}
        sizes="max(100vw, 178svh)"
        alt=""
        draggable={false}
        decoding="async"
        fetchPriority="high"
      />
    </picture>
  );
}
