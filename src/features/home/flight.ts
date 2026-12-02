export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Avance del viaje según el scroll: 0 donde empieza, 1 donde el producto llega a su casilla. */
export const flightProgress = (scroll: number, start: number, end: number): number =>
  clamp((scroll - start) / Math.max(1, end - start));

/** El rectángulo que de verdad ocupa una imagen con `object-fit: contain`. */
export function containBox(box: Box, naturalWidth: number, naturalHeight: number, alignY = 0.5): Box {
  if (!naturalWidth || !naturalHeight) return box;
  const scale = Math.min(box.width / naturalWidth, box.height / naturalHeight);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) * alignY, width, height };
}

/**
 * Dónde va el producto en cada punto del viaje: parte exacto de donde estaba, crece un poco
 * de más a mitad de camino, se ladea y aterriza exacto en su casilla.
 */
export function flightFrame(progress: number, from: Box, to: Box) {
  const t = clamp(progress);
  const eased = t * t * (3 - 2 * t);
  const swell = Math.sin(Math.PI * t);
  const mix = (a: number, b: number) => a + (b - a) * eased;
  return {
    centerX: mix(from.x + from.width / 2, to.x + to.width / 2),
    centerY: mix(from.y + from.height / 2, to.y + to.height / 2),
    scale: mix(from.width / to.width, 1) * (1 + 0.22 * swell),
    rotate: -9 * swell,
  };
}
