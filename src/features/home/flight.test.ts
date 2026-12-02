import { describe, expect, it } from "vitest";

import { containBox, flightFrame, flightProgress } from "./flight";

const from = { x: 0, y: 0, width: 100, height: 100 };
const to = { x: 300, y: 500, width: 200, height: 200 };

describe("vuelo del producto", () => {
  it("avanza entre el inicio y el final del scroll", () => {
    expect(flightProgress(50, 100, 300)).toBe(0);
    expect(flightProgress(200, 100, 300)).toBe(0.5);
    expect(flightProgress(900, 100, 300)).toBe(1);
  });

  it("parte exacto de donde estaba y llega exacto a la casilla", () => {
    expect(flightFrame(0, from, to)).toMatchObject({ centerX: 50, centerY: 50, scale: 0.5 });
    const landed = flightFrame(1, from, to);
    expect(landed).toMatchObject({ centerX: 400, centerY: 600 });
    expect(landed.scale).toBeCloseTo(1);
    expect(landed.rotate).toBeCloseTo(0);
  });

  it("crece de más a mitad de camino", () => {
    expect(flightFrame(0.5, from, to).scale).toBeGreaterThan(0.75);
  });

  it("calcula el área real de una imagen contenida", () => {
    expect(containBox({ x: 0, y: 0, width: 200, height: 100 }, 50, 100)).toEqual({ x: 75, y: 0, width: 50, height: 100 });
    expect(containBox({ x: 0, y: 0, width: 100, height: 200 }, 100, 100, 1).y).toBe(100);
  });
});
