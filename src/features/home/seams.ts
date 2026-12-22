import type { StoryItem } from "@/src/features/landing/content/landing-content";

export type SectionKey = "hero" | "ritual" | "products" | "treatments" | "stories" | "promise-forest" | "promise-stone" | "visit";

export type SeamKind = "thread" | "shelf" | "arch" | "bowl" | "frame";

export type PublishedStory = StoryItem & { before: string; after: string };

/** Solo las historias con fotos reales: nunca se muestran espacios de relleno. */
export function publishedStories(stories: StoryItem[]): PublishedStory[] {
  return stories.filter((story): story is PublishedStory => Boolean(!story.sample && story.before && story.after));
}

/** El gesto con el que una sección llega después de otra. */
export function seamBetween(previous: SectionKey, next: SectionKey): SeamKind {
  if (next === "ritual") return "thread";
  if (next === "treatments" || next === "promise-forest") return "arch";
  if (previous === "treatments") return "bowl";
  if (next === "visit") return "frame";
  return "shelf";
}
