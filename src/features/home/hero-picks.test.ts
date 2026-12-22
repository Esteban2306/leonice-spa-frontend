import { describe, expect, it } from "vitest";

import { heroPicks } from "./hero-picks";

const list = (...names: string[]) => names.map((name) => ({ name }));
const names = (items: { name: string }[]) => items.map((item) => item.name);

describe("heroPicks", () => {
  it("pone primero alisado, hidratación y corte", () => {
    const picked = heroPicks(list("Botox capilar", "Corte de puntas", "Postalisado", "Hidratación", "Alisado orgánico"));
    expect(names(picked)).toEqual(["Alisado orgánico", "Hidratación", "Corte de puntas", "Botox capilar"]);
  });

  it("no repite ni inventa cuando el catálogo es corto", () => {
    expect(names(heroPicks(list("Corte", "Color")))).toEqual(["Corte", "Color"]);
    expect(heroPicks([])).toEqual([]);
  });
});
