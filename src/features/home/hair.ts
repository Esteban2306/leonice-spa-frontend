// Mechón generado por código. Es determinista (semilla fija) para que servidor y navegador
// dibujen exactamente lo mismo.
export const BOX = { width: 400, height: 500 } as const;

/** Estado del mechón: como llega, o como queda con cada servicio. */
export type HairLook = "dry" | "straight" | "hydrated" | "cut";

export interface Strand {
  d: string;
  /** Tono, del más oscuro (0) al más claro (3). */
  shade: number;
  width: number;
}

const TOP = 44;
const LENGTH = 436;
/** Largo (0 a 1) donde quedan las puntas después del corte. */
export const CUT_AT = 0.84;
const LOCKS = 14;
const STEPS = 28;

function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

const SHAPES = {
  // wave: ondulación; frizz: encrespado; clump: cuánto se juntan los cabellos en mechas.
  dry: { wave: 9, turns: 9, frizz: 1, clump: 0.1, spread: 1.14, stray: 0.1 },
  straight: { wave: 1, turns: 3, frizz: 0, clump: 0.14, spread: 0.94, stray: 0 },
  hydrated: { wave: 12, turns: 10, frizz: 0, clump: 0.34, spread: 1, stray: 0.01 },
  cut: { wave: 4, turns: 6, frizz: 0.12, clump: 0.2, spread: 0.98, stray: 0 },
} as const;

export function buildHair(look: HairLook, count: number, seed = 7): Strand[] {
  const next = random(seed);
  const shape = SHAPES[look];
  const locks = Array.from({ length: LOCKS }, () => ({ phase: next() * Math.PI * 2, length: next(), sway: next() - 0.5 }));

  return Array.from({ length: count }, () => {
    // Los mismos sorteos en todos los estados: cada cabello conserva su identidad.
    const u = next();
    const own = next() * Math.PI * 2;
    const jitter = next() - 0.5;
    const ragged = next();
    const stray = next();
    const side = next() < 0.5 ? -1 : 1;
    const shade = Math.min(3, Math.floor(next() * 4));
    const width = 0.55 + next() * 1.05;

    const index = Math.min(LOCKS - 1, Math.floor(u * LOCKS));
    const lock = locks[index];
    const center = (index + 0.5) / LOCKS;
    const across = u + (center - u) * shape.clump - 0.5;

    const length =
      look === "dry"
        ? 0.7 + 0.3 * ragged * (0.5 + 0.5 * lock.length)
        : look === "cut"
          ? CUT_AT + 0.006 * ragged - 0.05 * (across * 2) ** 2
          : 0.82 + 0.13 * lock.length + 0.05 * ragged;

    let d = "";
    for (let step = 0; step <= STEPS; step += 1) {
      const t = (step / STEPS) * length;
      // Sale recogido de la pinza y cae abriéndose poco a poco, con las puntas cerrando.
      const open = 0.5 + 0.5 * smooth(t / 0.7);
      const taper = 1 - 0.3 * smooth((t - 0.66) / 0.34);
      let x = BOX.width / 2 + across * 232 * shape.spread * open * taper + jitter * 9;
      x += shape.wave * smooth(t / 0.5) * Math.sin(t * shape.turns + lock.phase);
      // La caída en S que comparten todos: sin ella parece un fleco, no un mechón.
      x += 17 * Math.sin(t * 4.4 - 0.5) * smooth(t / 0.3) + lock.sway * 10 * t;
      x += shape.frizz * (1 + 4.2 * t) * (Math.sin(t * 27 + own) * 0.75 + Math.sin(t * 53 + own * 2) * 0.25);
      if (stray < shape.stray) x += side * 46 * t * t;
      const y = TOP + t * LENGTH;
      d += `${step === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return { d, shade, width: Number(width.toFixed(2)) };
  });
}
