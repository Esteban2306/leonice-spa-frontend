"use client";

import { useEffect } from "react";

/** Margen antes de entrar en pantalla en el que la sección ya vuelve a pintarse. */
const MARGIN = "35% 0px";

/**
 * Marca con `data-off` las secciones lejos de la pantalla: ahí no se animan ni se pintan las
 * luces y fondos (ver performance.css). El contenido no cambia, así que nada se mueve de sitio.
 */
export function ScreenRest() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.toggleAttribute("data-off", !entry.isIntersecting)),
      { rootMargin: MARGIN },
    );
    const sections = document.querySelectorAll("main section[id]");
    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      sections.forEach((section) => section.removeAttribute("data-off"));
    };
  }, []);

  return null;
}
