import { describe, expect, it } from "vitest";

import { buildHair, CUT_AT } from "./hair";

const tips = (look: Parameters<typeof buildHair>[0]) =>
  buildHair(look, 120).map((strand) => Number(strand.d.slice(strand.d.lastIndexOf(" ") + 1)));
const range = (values: number[]) => Math.max(...values) - Math.min(...values);

describe("buildHair", () => {
  it("es determinista: servidor y navegador dibujan lo mismo", () => {
    expect(buildHair("dry", 20)).toEqual(buildHair("dry", 20));
  });

  it("el corte empareja las puntas", () => {
    expect(range(tips("cut"))).toBeLessThan(range(tips("dry")) / 3);
    expect(Math.max(...tips("cut"))).toBeLessThan(44 + 436 * (CUT_AT + 0.02));
  });

  it("los primeros cabellos no dependen de cuántos se pidan: el brillo cae sobre ellos", () => {
    expect(buildHair("straight", 320).slice(0, 110)).toEqual(buildHair("straight", 110));
  });

  it("no produce coordenadas inválidas", () => {
    for (const strand of buildHair("hydrated", 60)) expect(strand.d).not.toContain("NaN");
  });
});
