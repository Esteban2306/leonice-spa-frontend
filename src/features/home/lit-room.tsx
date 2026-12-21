import type { ReactNode } from "react";

/** Fondo del hero: la foto dentro del marco, con una luz desde arriba y luz indirecta en el borde. */
export function LitRoom({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="hp-niche">
        {children}
        <div data-glow className="hp-toplight" />
        <div className="hp-lamp" />
        <div data-glow className="hp-cove" />
      </div>
      <div className="hp-dawn" />
    </div>
  );
}
