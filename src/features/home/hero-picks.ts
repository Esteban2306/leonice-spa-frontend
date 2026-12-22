/** Procedimientos de cabello que van primero bajo la foto, en este orden. */
const FIRST = [/^alisado/i, /hidrata/i, /corte/i];

/** Hasta `count` procedimientos: los de cabello primero y se completa con el resto del catálogo. */
export function heroPicks<T extends { name: string }>(treatments: T[], count = 4): T[] {
  const first = FIRST.flatMap((pattern) => treatments.find((item) => pattern.test(item.name)) ?? []);
  return [...new Set([...first, ...treatments])].slice(0, count);
}
