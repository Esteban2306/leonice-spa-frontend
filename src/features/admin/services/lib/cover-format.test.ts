import { describe, expect, it } from "vitest";

import { coverFormatWarnings } from "@/src/features/admin/services/lib/cover-format";

describe("coverFormatWarnings", () => {
  it("1080 × 1920 no avisa nada", () => {
    expect(coverFormatWarnings(1080, 1920)).toEqual([]);
  });

  it("tolera una pequeña desviación de la proporción", () => {
    expect(coverFormatWarnings(1000, 1700)).toEqual([]);
  });

  it("avisa si es horizontal o cuadrada", () => {
    expect(coverFormatWarnings(1920, 1080)[0]).toMatch(/más ancha/);
    expect(coverFormatWarnings(1200, 1200)[0]).toMatch(/más ancha/);
  });

  it("avisa si es más alta que 9:16", () => {
    expect(coverFormatWarnings(600, 1800)[0]).toMatch(/más alta/);
  });

  it("avisa si es muy chica", () => {
    expect(coverFormatWarnings(540, 960).join(" ")).toMatch(/borrosa/);
  });

  it("sin medidas válidas no inventa avisos", () => {
    expect(coverFormatWarnings(0, 0)).toEqual([]);
  });
});
