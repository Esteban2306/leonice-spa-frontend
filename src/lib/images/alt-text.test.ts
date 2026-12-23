import { describe, expect, it } from "vitest";

import { beforeAfterAlt, describedAlt, productAlt, singleBrand, treatmentAlt } from "@/src/lib/images/alt-text";

describe("productAlt", () => {
  it("lleva el nombre, la marca y la descripción", () => {
    expect(productAlt("Shampoo reparador", "Limpia sin resecar y repara las puntas.", "Kérastase")).toBe(
      "Producto: Shampoo reparador de Kérastase. Limpia sin resecar y repara las puntas.",
    );
  });

  it("sin descripción ni marca queda solo el nombre", () => {
    expect(productAlt("Shampoo reparador", null)).toBe("Producto: Shampoo reparador");
    expect(productAlt("  Mascarilla   nutritiva ", "")).toBe("Producto: Mascarilla nutritiva");
  });

  it("recorta la descripción larga en una palabra completa y nunca pasa de 140", () => {
    const long = "Una fórmula con aceites y proteínas ".repeat(20);
    const alt = productAlt("Mascarilla nutritiva", long);
    expect(alt.length).toBeLessThanOrEqual(140);
    expect(alt.endsWith("…")).toBe(true);
    expect(alt).not.toMatch(/\s…$/);
  });

  it("un nombre larguísimo no deja espacio a una descripción cortada a la mitad", () => {
    const alt = productAlt("N".repeat(130), "Descripción corta");
    expect(alt.length).toBeLessThanOrEqual(140);
    expect(alt).not.toContain("Descripción");
  });
});

describe("treatmentAlt", () => {
  it("nombre y frase del tratamiento", () => {
    expect(treatmentAlt("Botox capilar", "Alisa el frizz y devuelve el brillo.")).toBe(
      "Tratamiento: Botox capilar. Alisa el frizz y devuelve el brillo.",
    );
  });

  it("no duplica el punto final del nombre", () => {
    expect(describedAlt("Tratamiento:", "Botox capilar.", "Brillo")).toBe("Tratamiento: Botox capilar. Brillo");
  });
});

describe("beforeAfterAlt", () => {
  it("dice qué momento muestra y de qué tratamiento", () => {
    expect(beforeAfterAlt("before", "Keratina")).toBe("Cabello de una clienta antes del tratamiento Keratina");
    expect(beforeAfterAlt("after", "Keratina")).toBe("Cabello de una clienta después del tratamiento Keratina");
  });
});

describe("singleBrand", () => {
  it("devuelve la marca solo si es única", () => {
    expect(singleBrand(["Olaplex", "Olaplex", " Olaplex "])).toBe("Olaplex");
    expect(singleBrand(["Olaplex", "Kérastase"])).toBeNull();
    expect(singleBrand([null, ""])).toBeNull();
  });
});
