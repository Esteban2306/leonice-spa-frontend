const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** Avance en pasos: 0 cuando el escenario queda fijo y `steps` cuando se suelta. */
export function stepPosition(trackTop: number, trackHeight: number, viewport: number, steps: number): number {
  const travel = Math.max(1, trackHeight - viewport);
  return clamp((-trackTop / travel) * steps, -1, steps);
}

export function activeStep(position: number, steps: number): number {
  return clamp(Math.floor(position + 0.1), 0, steps - 1);
}

/** Cuánto está destapada la imagen del paso `index` (0 a 1). */
export function reveal(position: number, index: number): number {
  // La primera empieza a abrirse mientras la sección todavía va entrando.
  if (index === 0) return clamp((position + 0.5) / 1.1);
  return clamp((position - index + 0.25) / 0.55);
}
