/** Fondo del hero: mármol, una luz que baja desde arriba y luz indirecta en el borde. */
export function LitRoom() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="hp-niche">
        <div data-glow className="hp-toplight" />
        <div className="hp-sheen" />
        <div className="hp-lamp" />
        <div data-glow className="hp-cove" />
      </div>
      <div className="hp-dawn" />
      <div data-glow className="hp-spill" />
    </div>
  );
}
