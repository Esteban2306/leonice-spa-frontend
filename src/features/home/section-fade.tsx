// Paso de luz entre dos secciones, como el del hero: largo, sin franja propia y con los dos
// extremos en el color exacto de cada vecina. Va en el flujo, así que no tapa texto.
const GOLD = "#e3b873";
const STEPS = 20;
// Arranca y llega sin pendiente: el ojo no encuentra dónde empieza ni dónde termina.
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

// Claridad aproximada (0 a 1) de un color #rrggbb.
const lightness = (hex: string) =>
  [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => sum + (weight * parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)) / 255, 0);

export function SectionBlend({ from, to }: { from: string; to: string }) {
  // Cuánto contrastan las dos vecinas: de eso dependen el alto y la calidez.
  const contrast = Math.abs(lightness(from) - lightness(to));
  const stops = Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS;
    const base = `color-mix(in oklab, ${to} ${(ease(t) * 100).toFixed(1)}%, ${from})`;
    // Entre claro y oscuro el punto medio se vería gris: un toque de luz lo calienta, sin
    // llegar a verse como una raya dorada.
    const gold = (44 * contrast * Math.sin(Math.PI * t) ** 2).toFixed(1);
    return `color-mix(in oklab, ${GOLD} ${gold}%, ${base}) ${(t * 100).toFixed(1)}%`;
  });
  // La misma luz tibia del final del hero: muy ancha y apagada antes de tocar los bordes.
  const light = (0.3 * contrast).toFixed(2);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none"
      style={{
        height: `calc(clamp(13rem, 46svh, 28rem) * ${(0.28 + 0.72 * Math.min(1, contrast / 0.75)).toFixed(2)})`,
        // Un píxel de solape a cada lado evita líneas por redondeo.
        marginBlock: "-1px",
        background: `radial-gradient(closest-side, rgb(255 214 146 / ${light}), rgb(255 214 146 / 0)) 50% 50% / 150% 96% no-repeat, linear-gradient(180deg, ${stops.join(", ")})`,
      }}
    />
  );
}
