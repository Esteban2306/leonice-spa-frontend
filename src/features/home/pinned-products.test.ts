import { describe, expect, it } from "vitest";

import { pinFirst } from "./pinned-products";

const item = (slug: string) => ({ id: `id-${slug}`, slug });
const mask = item("mascarilla-hair-therapy-amazonica");
const argan = item("ritual-argan-boom-y-blindaje-termico");
const loss = item("ritual-hair-therapy-anticaida");
const other = item("otro");

describe("pinFirst", () => {
  it("pone los tres fijos primero y en su orden, sin repetirlos", () => {
    expect(pinFirst([other, loss, mask, argan], [])).toEqual([mask, argan, loss, other]);
  });

  it("trae del catálogo el que no esté destacado", () => {
    expect(pinFirst([other, mask], [argan, loss, other])).toEqual([mask, argan, loss, other]);
  });

  it("si faltan, conserva el orden que venía", () => {
    expect(pinFirst([other, loss], [])).toEqual([loss, other]);
  });
});
