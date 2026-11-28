import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import shots from "./shots.json";
import { TUTORIALS } from "./topics";

describe("tutorials", () => {
  it("has a screenshot with a highlight for every step", () => {
    const known = shots as Record<string, { box: { width: number } }>;
    for (const { steps } of Object.values(TUTORIALS)) {
      for (const { shot } of steps) {
        expect(known[shot]?.box.width, shot).toBeGreaterThan(0);
        expect(existsSync(`public/tutorials/${shot}.jpg`), shot).toBe(true);
      }
    }
  });
});
