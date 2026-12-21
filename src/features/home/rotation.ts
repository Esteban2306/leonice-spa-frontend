/** Puestos de distancia desde el frente a cada lado; el último queda invisible, de relevo. */
export const REACH = 2;

/** Distancia de un elemento al frente del disco, por el camino corto (negativa: ya pasó). */
export function offsetOf(index: number, position: number, total: number): number {
  const ahead = (((index - position) % total) + total) % total;
  return ahead > total / 2 ? ahead - total : ahead;
}

/**
 * Orden de paso cuando pocos tienen video o foto: uno con medios cada tres puestos, así
 * siempre hay al menos una imagen real a la vista sin dejar de pasar por todos.
 */
export function spreadMedia<T>(items: T[], hasMedia: (item: T) => boolean): T[] {
  const media = items.filter(hasMedia);
  const rest = items.filter((item) => !hasMedia(item));
  if (!media.length || rest.length < 2) return items;
  const groups = Math.max(media.length, Math.ceil(rest.length / 2));
  return Array.from({ length: groups }, (_, i) => [
    media[i % media.length],
    rest[(2 * i) % rest.length],
    rest[(2 * i + 1) % rest.length],
  ]).flat();
}

/** Repite la lista completa hasta tener al menos `min` puestos, para que el abanico no quede a medias. */
export function fillRing<T>(items: T[], min: number): T[] {
  if (!items.length) return items;
  const laps = Math.ceil(min / items.length);
  return Array.from({ length: laps }, () => items).flat();
}
