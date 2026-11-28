import { useSyncExternalStore } from "react";

export const BELOW_DESK = "(max-width: 63.99rem)";

function subscribe(onChange: () => void): () => void {
  const viewport = window.visualViewport;
  const media = window.matchMedia(BELOW_DESK);
  viewport?.addEventListener("resize", onChange);
  viewport?.addEventListener("scroll", onChange);
  media.addEventListener("change", onChange);
  return () => {
    viewport?.removeEventListener("resize", onChange);
    viewport?.removeEventListener("scroll", onChange);
    media.removeEventListener("change", onChange);
  };
}

function snapshot(): string {
  const viewport = window.visualViewport;
  if (!viewport || viewport.scale > 1.01) return "";
  if (!window.matchMedia(BELOW_DESK).matches) return "";
  return `${Math.round(viewport.height)}:${Math.round(viewport.offsetTop)}`;
}

/**
 * Area left visible on a phone, so the chat stays above the on-screen keyboard
 * (iOS does not shrink the layout viewport). Undefined on desktop.
 */
export function useVisibleViewport():
  { height: number; top: number; bottom: "auto" } | undefined {
  const value = useSyncExternalStore(subscribe, snapshot, () => "");
  if (!value) return undefined;
  const [height, top] = value.split(":").map(Number);
  return { height, top, bottom: "auto" };
}
