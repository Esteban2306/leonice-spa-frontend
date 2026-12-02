import { describe, expect, it } from "vitest";

import { byTime, halfHours } from "./treatment-times";

const items = [45, 60, 90, 120, 150, 180].map((durationMinutes) => ({ durationMinutes }));
const minutes = (id: Parameters<typeof byTime>[1]) => byTime(items, id).map((item) => item.durationMinutes);

describe("filtros por tiempo", () => {
  it("reparte cada duración en un solo tramo", () => {
    expect(minutes("corto")).toEqual([45, 60]);
    expect(minutes("medio")).toEqual([90, 120]);
    expect(minutes("largo")).toEqual([150, 180]);
    expect(minutes("todos")).toHaveLength(6);
  });

  it("cuenta las medias horas", () => {
    expect(halfHours(45)).toBe(2);
    expect(halfHours(180)).toBe(6);
    expect(halfHours(0)).toBe(1);
  });
});
