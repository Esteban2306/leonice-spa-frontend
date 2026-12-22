/** Puestos de distancia desde el frente a cada lado; el último queda invisible, de relevo. */
export const REACH = 2;

/** Distancia de un elemento al frente del disco, por el camino corto (negativa: ya pasó). */
export function offsetOf(index: number, position: number, total: number): number {
  const ahead = (((index - position) % total) + total) % total;
  return ahead > total / 2 ? ahead - total : ahead;
}

/** Repite la lista completa hasta tener al menos `min` puestos, para que el abanico no quede a medias. */
export function fillRing<T>(items: T[], min: number): T[] {
  if (!items.length) return items;
  const laps = Math.ceil(min / items.length);
  return Array.from({ length: laps }, () => items).flat();
}
