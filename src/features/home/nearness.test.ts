import { describe, expect, it } from "vitest";

import { LIGHT_RADIUS, nearness } from "./nearness";

const box = { left: 100, top: 100, right: 200, bottom: 150 };

describe("nearness", () => {
  it("es plena con el puntero encima y nula desde el radio", () => {
    expect(nearness(150, 120, box)).toBe(1);
    expect(nearness(200 + LIGHT_RADIUS, 120, box)).toBe(0);
    expect(nearness(2000, 2000, box)).toBe(0);
  });

  it("decae al alejarse", () => {
    const close = nearness(220, 120, box);
    const far = nearness(320, 120, box);
    expect(close).toBeGreaterThan(far);
    expect(far).toBeGreaterThan(0);
  });
});
