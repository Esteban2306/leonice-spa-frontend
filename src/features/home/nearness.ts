interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Radio en px alrededor del puntero en el que los elementos reaccionan. */
export const LIGHT_RADIUS = 220;

/**
 * Cuánta luz recibe un elemento: 1 con el puntero encima y 0 a partir del radio. Va en pasos
 * de 0.1 para repintar solo cuando el cambio se nota.
 */
export function nearness(x: number, y: number, box: Box, radius = LIGHT_RADIUS): number {
  const dx = Math.max(box.left - x, 0, x - box.right);
  const dy = Math.max(box.top - y, 0, y - box.bottom);
  const near = Math.max(0, 1 - Math.hypot(dx, dy) / radius);
  return Math.round(near * near * 10) / 10;
}
