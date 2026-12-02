import { describe, expect, it } from "vitest";

import { activeStep, reveal, stepPosition } from "./ritual-progress";

describe("ritual", () => {
  it("convierte el scroll en pasos", () => {
    expect(stepPosition(0, 4400, 1000, 4)).toBeCloseTo(0);
    expect(stepPosition(-1700, 4400, 1000, 4)).toBeCloseTo(2);
    expect(stepPosition(-9999, 4400, 1000, 4)).toBe(4);
    expect(stepPosition(9999, 4400, 1000, 4)).toBe(-1);
  });

  it("cada imagen queda completa dentro de su propio paso", () => {
    [0, 1, 2, 3].forEach((index) => {
      expect(activeStep(index + 0.7, 4)).toBe(index);
      expect(reveal(index + 0.7, index)).toBe(1);
      if (index > 0) expect(reveal(index - 0.5, index)).toBe(0);
    });
    expect(activeStep(-1, 4)).toBe(0);
    expect(activeStep(4, 4)).toBe(3);
  });
});
