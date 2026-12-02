import { describe, expect, it } from "vitest";

import type { LandingProduct } from "@/src/features/landing/content/landing-content";
import { productBrands } from "./catalog-figures";

const product = (...variants: [string, number | null][]): LandingProduct => ({
  id: "p",
  name: "Producto",
  description: null,
  categoryName: null,
  tags: [],
  image: null,
  variants: variants.map(([brand, pricePesos], index) => ({
    id: String(index),
    brand,
    presentation: "",
    pricePesos,
    imageUrl: null,
  })),
});

describe("productBrands", () => {
  it("lists each real brand once", () => {
    const brands = productBrands([
      product(["Salerm", 1], ["Por confirmar", 1]),
      product(["Salerm", 1], ["Anva", 1], ["Accesorios", 1]),
    ]);
    expect(brands).toEqual(["Anva", "Salerm"]);
  });
});
