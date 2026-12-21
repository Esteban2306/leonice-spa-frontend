import { describe, expect, it } from "vitest";

import { offsetOf, spreadMedia, fillRing } from "./rotation";

const visible = (position: number, total: number) =>
  [-1, 0, 1].map((step) => (((position + step) % total) + total) % total);

describe("offsetOf", () => {
  it("mide por el camino corto, hacia adelante o hacia atrás", () => {
    expect(offsetOf(0, 0, 16)).toBe(0);
    expect(offsetOf(1, 0, 16)).toBe(1);
    expect(offsetOf(15, 0, 16)).toBe(-1);
    expect(offsetOf(0, 15, 16)).toBe(1);
  });

  it("admite posiciones fuera de rango en ambos sentidos", () => {
    expect(offsetOf(2, 34, 16)).toBe(0);
    expect(offsetOf(15, -1, 16)).toBe(0);
  });
});

describe("spreadMedia", () => {
  const items = Array.from({ length: 16 }, (_, index) => index);

  it("deja siempre una imagen real a la vista y pasa por todos", () => {
    const order = spreadMedia(items, (item) => item < 2);
    for (let tick = 0; tick < order.length * 3; tick += 1) {
      const shown = visible(tick, order.length).map((index) => order[index]);
      expect(shown.filter((item) => item < 2)).toHaveLength(1);
      expect(new Set(shown).size).toBe(3);
    }
    expect(new Set(order).size).toBe(16);
  });

  it("no cambia el orden si no hay medios o casi todos los tienen", () => {
    expect(spreadMedia(items, () => false)).toEqual(items);
    expect(spreadMedia(items, (item) => item > 0)).toEqual(items);
  });
});

describe("fillRing", () => {
  it("repite vueltas completas hasta llenar el abanico", () => {
    expect(fillRing([1], 7)).toHaveLength(7);
    expect(fillRing([1, 2, 3], 7)).toEqual([1, 2, 3, 1, 2, 3, 1, 2, 3]);
    expect(fillRing([1, 2, 3, 4], 7)).toHaveLength(8);
    expect(fillRing([1, 2, 3, 4, 5, 6, 7, 8], 7)).toHaveLength(8);
    expect(fillRing([], 7)).toEqual([]);
  });

  it("con el anillo lleno, los cinco puestos visibles quedan ocupados una sola vez", () => {
    for (const total of [3, 4, 5]) {
      const ring = fillRing(Array.from({ length: total }, (_, i) => i), 7);
      for (let active = 0; active < ring.length; active++) {
        const seen = ring.map((_, i) => offsetOf(i, active, ring.length)).filter((offset) => Math.abs(offset) <= 2);
        expect(seen.toSorted((a, b) => a - b)).toEqual([-2, -1, 0, 1, 2]);
      }
    }
  });
});
