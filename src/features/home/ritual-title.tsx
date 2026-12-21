"use client";

import { useEffect, useRef } from "react";

/**
 * El titular dice el método y lo muestra: «miramos» queda enfocado como en la microcámara
 * y «tratamos» recibe luz de vela y una hebra de cabello que fluye.
 */
export function RitualTitle({ id }: { id: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  // Sin script o sin movimiento se ve completo; solo se esconde para animar la entrada.
  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    node.dataset.wait = "";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        delete node.dataset.wait;
        observer.disconnect();
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      delete node.dataset.wait;
    };
  }, []);

  return (
    <div className="rt-heading">
      <h2 ref={ref} id={id} className="rt-title">
        <span className="rt-title-focus">
          Primero miramos.
          <span aria-hidden="true" className="rt-reticle">
            <i />
            <i />
            <i />
            <i />
          </span>
        </span>{" "}
        <span className="rt-title-soul">
          Después tratamos.
          <svg aria-hidden="true" className="rt-strand" viewBox="0 0 600 70" fill="none">
            <defs>
              <linearGradient id="rt-strand-gold" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#bf9250" stopOpacity="0" />
                <stop offset="0.18" stopColor="#a9772f" />
                <stop offset="0.7" stopColor="#d7a653" />
                <stop offset="1" stopColor="#ffb648" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path pathLength="1" strokeWidth="2.4" d="M4 30C96 58 170 62 262 40S430 4 514 22c34 8 58 18 82 8" />
            <path pathLength="1" strokeWidth="1.2" d="M30 22c82 40 176 48 262 24s150-40 232-22c28 6 46 20 70 22" />
            <path pathLength="1" strokeWidth="0.7" d="M70 44c70 18 150 14 218-8s168-34 292 12" />
          </svg>
        </span>
      </h2>
      <p className="rt-lead">Así es una cita en Leonice: criterio clínico y alma de spa.</p>
    </div>
  );
}
