import { describe, expect, it } from "vitest";

import { toStory } from "@/src/features/landing/api/landing-testimonials";
import { publishedStories, seamBetween } from "./seams";

const story = { id: "1", title: "Alisado", treatment: "Alisado", quote: "", author: "", before: "a.webp", after: "b.webp", sample: false };

describe("publishedStories", () => {
  it("deja solo las historias reales con antes y después", () => {
    const list = [story, { ...story, id: "2", after: null }, { ...story, id: "3", sample: true }, { ...story, id: "4", before: null }];
    expect(publishedStories(list).map((item) => item.id)).toEqual(["1"]);
  });
});

describe("testimonios del panel en la portada", () => {
  const photo = (name: string) => `https://res.cloudinary.com/exyhq5ry/image/upload/v1/leonice-spa/testimonials/${name}.jpg`;
  const fromApi = { id: "t1", authorName: "M. R.", quote: "Una frase de la clienta.", treatmentName: "Alisado", beforeImageUrl: photo("antes"), afterImageUrl: photo("despues") };

  it("muestra los datos y las dos fotos que entrega la API", () => {
    expect(publishedStories([toStory(fromApi)])).toMatchObject([
      { author: "M. R.", quote: fromApi.quote, treatment: "Alisado", before: fromApi.beforeImageUrl, after: fromApi.afterImageUrl },
    ]);
  });

  it("deja fuera el que aún no tiene las dos fotos", () => {
    expect(publishedStories([toStory({ ...fromApi, afterImageUrl: null })])).toEqual([]);
  });
});

describe("seamBetween", () => {
  it("da a cada unión su gesto", () => {
    expect(seamBetween("hero", "ritual")).toBe("thread");
    expect(seamBetween("ritual", "products")).toBe("shelf");
    expect(seamBetween("products", "treatments")).toBe("arch");
    expect(seamBetween("stories", "promise")).toBe("shelf");
    expect(seamBetween("treatments", "stories")).toBe("bowl");
    expect(seamBetween("promise", "visit")).toBe("frame");
  });
});
