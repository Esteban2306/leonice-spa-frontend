"use client";

import { useEffect, useState } from "react";

import { ActionLink, BookingLink } from "@/src/features/landing/components/action-link";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";

// Barra del celular: cita y productos con el mismo peso, al salir del héroe.
export function HomeDock() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(SECTION_IDS.home);
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      rootMargin: "0px 0px -40% 0px",
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={!visible}
      className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-2 gap-2 rounded-full bg-[#062112]/95 p-2 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)] transition-[transform,opacity] duration-500 ease-out desk:hidden ${
        visible ? "translate-y-0 opacity-100" : "translate-y-[140%] opacity-0"
      }`}
    >
      <BookingLink variant="sand" size="sm" arrow={false}>
        Agendar cita
      </BookingLink>
      <ActionLink variant="cream" size="sm" arrow={false} to={SECTION_IDS.products}>
        Productos
      </ActionLink>
    </div>
  );
}
