/**
 * Los tres que abren el estante del ritual y la sección de productos, en este orden. Es una
 * elección de composición: se ven bien juntos, así que no dependen del orden automático.
 */
const PINNED = [
  "mascarilla-hair-therapy-amazonica",
  "ritual-argan-boom-y-blindaje-termico",
  "ritual-hair-therapy-anticaida",
];

/** Pone los fijos primero; si alguno no está en el catálogo, se conserva el orden que venía. */
export function pinFirst<T extends { id: string; slug?: string | null }>(products: T[], catalog: T[]): T[] {
  const pinned = PINNED.flatMap(
    (slug) => [...products, ...catalog].find((product) => product.slug === slug) ?? [],
  );
  return [...pinned, ...products.filter((product) => !pinned.some((other) => other.id === product.id))];
}
