import type { CSSProperties } from "react";

import type { SeamKind } from "./seams";

import "./section-seam.css";

// Forma (en una caja de 100 × 100 estirada) y su canto, para las uniones curvas.
const CURVES = {
  arch: "M0 100 Q50 -92 100 100",
  bowl: "M0 0 Q50 192 100 0",
} as const;

/**
 * Unión entre dos secciones: la que llega trae su borde encendido. Los dos extremos tienen el
 * color exacto de cada vecina y el movimiento va ligado al scroll solo con CSS.
 */
export function SectionSeam({ kind, from, to }: { kind: SeamKind; from: string; to: string }) {
  const curve = kind === "arch" || kind === "bowl" ? CURVES[kind] : null;
  return (
    <div aria-hidden="true" className="seam" data-seam={kind} style={{ "--from": from, "--to": to } as CSSProperties}>
      {curve ? (
        <div className="seam-rise">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path className="seam-fill" d={`${curve} ${kind === "arch" ? "Z" : "V100 H0 Z"}`} />
          </svg>
          <svg className="seam-edge" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={curve} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      ) : (
        <span className="seam-mark" />
      )}
    </div>
  );
}
