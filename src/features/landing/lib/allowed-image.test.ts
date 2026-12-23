import { afterEach, describe, expect, it, vi } from "vitest";

import { allowedImageUrl } from "@/src/features/landing/lib/allowed-image";

describe("allowedImageUrl", () => {
  it("acepta solo imágenes de la cuenta de Cloudinary configurada", () => {
    const ok = "https://res.cloudinary.com/exyhq5ry/image/upload/v1/leonice-spa/products/a.jpg";
    expect(allowedImageUrl(ok)).toBe(ok);
  });

  it("descarta hosts no configurados, http y URLs rotas", () => {
    expect(allowedImageUrl("https://ejemplo.com/shampoo.jpg")).toBeNull();
    expect(allowedImageUrl("http://res.cloudinary.com/exyhq5ry/a.jpg")).toBeNull();
    expect(allowedImageUrl("https://res.cloudinary.com/otra-cuenta/a.jpg")).toBeNull();
    expect(allowedImageUrl("no es una url")).toBeNull();
    expect(allowedImageUrl(null)).toBeNull();
  });
});

describe("allowedImageUrl con otra cuenta configurada", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("acepta la cuenta de NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME y descarta la anterior", async () => {
    vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "nueva-cuenta");
    vi.resetModules();
    const { allowedImageUrl: allowed } = await import("@/src/features/landing/lib/allowed-image");
    expect(allowed("https://res.cloudinary.com/nueva-cuenta/image/upload/v1/a.jpg")).not.toBeNull();
    expect(allowed("https://res.cloudinary.com/exyhq5ry/image/upload/v1/a.jpg")).toBeNull();
  });

  it("un valor inválido en la variable no abre la puerta a otras rutas", async () => {
    vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "../otra");
    vi.resetModules();
    const { allowedImageUrl: allowed } = await import("@/src/features/landing/lib/allowed-image");
    expect(allowed("https://res.cloudinary.com/exyhq5ry/image/upload/v1/a.jpg")).not.toBeNull();
  });

  it("no acepta un host que solo se parece o una ruta que empieza igual", () => {
    expect(allowedImageUrl("https://res.cloudinary.com.evil.com/exyhq5ry/a.jpg")).toBeNull();
    expect(allowedImageUrl("https://res.cloudinary.com/exyhq5ry-otra/a.jpg")).toBeNull();
  });
});
