import sizes from "./hero-sizes.json";

/** Modelo del hero: la misma toma con el cabello reseco y tratado, una encima de la otra. */
export function HeroPhoto() {
  return (
    <div className="hm-frame">
      <div className="hm-stage">
        <HeroLayer state="antes" />
        <div className="hm-after">
          <HeroLayer state="despues" />
          {/* El lienzo dibuja la luz mechón por mechón; la imagen le sirve de textura
              y, sin WebGL, queda como un brillo quieto. */}
          <div className="hm-shine">
            <picture>
              <source media={PORTRAIT} srcSet="/hero/modelo-brillo-movil.webp" />
              <img data-shine-source src="/hero/modelo-brillo.webp" alt="" draggable={false} decoding="async" />
            </picture>
            <canvas data-shine aria-hidden="true" />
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

const HERO_ALT = {
  antes: "Modelo con el cabello reseco, antes del tratamiento",
  despues: "La misma modelo con el cabello tratado, con brillo y suavidad",
} as const;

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
        alt={HERO_ALT[state]}
        draggable={false}
        decoding="async"
        fetchPriority="high"
      />
    </picture>
  );
}
