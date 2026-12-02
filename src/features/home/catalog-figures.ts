import type { LandingProduct } from "@/src/features/landing/content/landing-content";

// Entradas del catálogo que no son una marca.
const NOT_A_BRAND = new Set(["Por confirmar", "Accesorios", "Varias marcas"]);

export function productBrands(products: LandingProduct[]): string[] {
  const names = products.flatMap((product) => product.variants.map((variant) => variant.brand));
  return [...new Set(names)]
    .filter((name) => name && !NOT_A_BRAND.has(name))
    .sort((a, b) => a.localeCompare(b, "es"));
}
