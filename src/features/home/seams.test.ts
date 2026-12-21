import { describe, expect, it } from "vitest";

import { publishedStories, seamBetween } from "./seams";

const story = { id: "1", title: "Alisado", treatment: "Alisado", quote: "", author: "", before: "a.webp", after: "b.webp", sample: false };

describe("publishedStories", () => {
  it("deja solo las historias reales con antes y después", () => {
    const list = [story, { ...story, id: "2", after: null }, { ...story, id: "3", sample: true }, { ...story, id: "4", before: null }];
    expect(publishedStories(list).map((item) => item.id)).toEqual(["1"]);
  });
});

describe("seamBetween", () => {
  it("da a cada unión su gesto", () => {
    expect(seamBetween("hero", "ritual")).toBe("thread");
    expect(seamBetween("ritual", "products")).toBe("shelf");
    expect(seamBetween("products", "treatments")).toBe("arch");
    expect(seamBetween("treatments", "promise-stone")).toBe("bowl");
    expect(seamBetween("treatments", "stories")).toBe("bowl");
    expect(seamBetween("stories", "promise-forest")).toBe("arch");
    expect(seamBetween("promise-stone", "visit")).toBe("frame");
  });
});
