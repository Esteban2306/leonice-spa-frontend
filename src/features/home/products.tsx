"use client";

import { useEffect, useRef } from "react";

import { ActionLink } from "@/src/features/landing/components/action-link";
import { productsContent, type LandingProduct } from "@/src/features/landing/content/landing-content";
import { PRODUCTS_PAGE } from "@/src/features/landing/lib/catalog-links";
import { SECTION_IDS } from "@/src/features/landing/lib/site-config";
import { ensureGsap, ScrollTrigger, useIsomorphicLayoutEffect } from "@/src/features/landing/motion/gsap";
import { useMediaQuery } from "@/src/features/landing/motion/use-media-query";
import { ProductCard } from "@/src/features/landing/sections/products/product-card";
import { useSectionMotion } from "./use-section-motion";

// En pantallas anchas y altas el estante avanza con el scroll; en las demás se desliza con el dedo.
const PINNED = "(min-width: 64rem) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

const isAccessory = (product: LandingProduct) => product.variants.every((variant) => variant.brand === "Accesorios");

interface ProductsProps {
  products: LandingProduct[];
  total: number;
  brands: string[];
}

export function HomeProducts({ products, total, brands }: ProductsProps) {
  const rootRef = useSectionMotion<HTMLElement>();
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  // Igual que en la portada actual: en pantallas pequeñas o bajas la card omite la descripción.
  const compact = useMediaQuery("(max-width: 640px)");
  const short = useMediaQuery("(max-height: 820px)");
  const dense = compact || short;

  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!stage || !viewport || !track) return;
    const gsap = ensureGsap();
    const mm = gsap.matchMedia();
    mm.add(PINNED, () => {
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      viewport.style.overflow = "hidden";
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          refreshPriority: 1,
        },
      });
      // El teclado debe poder alcanzar las tarjetas que aún no han entrado.
      const reveal = (event: FocusEvent) => {
        const card = (event.target as HTMLElement).closest("li");
        const trigger = tween.scrollTrigger;
        if (!card || !trigger || !distance()) return;
        viewport.scrollLeft = 0;
        const progress = Math.min(1, card.offsetLeft / distance());
        window.scrollTo({ top: trigger.start + progress * (trigger.end - trigger.start) });
      };
      track.addEventListener("focusin", reveal);
      return () => {
        track.removeEventListener("focusin", reveal);
        viewport.style.overflow = "";
      };
    });
    return () => mm.revert();
  }, [products.length]);

  // El estante fijado mide su sitio y su ancho al cargar. Si algo de arriba cambia de alto o la
  // ventana cambia de ancho, esas medidas quedan viejas (la sección se ve dos veces o se corta
  // por un lado): se vuelve a medir.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const topOf = () => Math.round(root.getBoundingClientRect().top + window.scrollY);
    let top = topOf();
    let width = document.documentElement.clientWidth;
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (Math.abs(topOf() - top) < 2 && document.documentElement.clientWidth === width) return;
        ScrollTrigger.refresh();
        top = topOf();
        width = document.documentElement.clientWidth;
      }, 200);
    });
    observer.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [rootRef]);

  return (
    <section
      ref={rootRef}
      id={SECTION_IDS.products}
      tabIndex={-1}
      aria-labelledby="home-products-title"
      className="relative bg-[#FDF8F1] outline-none"
    >
      <div ref={stageRef} data-flight-stage className="flex flex-col justify-center gap-8 overflow-hidden bg-[#FDF8F1] py-14 sm:gap-10 sm:py-20 desk:min-h-screen desk:gap-6 desk:pb-6 desk:pt-[calc(var(--nav-height)+1rem)]">
        <div className="mx-auto flex w-full max-w-[min(1320px,100vw-1rem)] flex-col gap-5 px-5 sm:px-8 desk:flex-row desk:items-end desk:justify-between">
          <div>
            <h2 id="home-products-title" className="font-heading text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[1.04] text-balance">
              {productsContent.title}
            </h2>
            <p className="mt-3 max-w-[58ch] text-lg text-[#062112]/75">
              {total} productos de {brands.length} marcas. Escríbenos y te decimos cuál le sirve a tu cabello.
            </p>
          </div>
          <ActionLink variant="ink" href={PRODUCTS_PAGE} className="self-start desk:self-auto">
            Ver todos
          </ActionLink>
        </div>

        <div ref={viewportRef} className="hp-shelf w-full scroll-px-5 sm:scroll-px-8 snap-x snap-mandatory overflow-x-auto">
          <ul ref={trackRef} className="relative flex w-max gap-4 px-5 pb-4 sm:gap-6 sm:px-8">
            {products
              .toSorted((a, b) => Number(isAccessory(a)) - Number(isAccessory(b)))
              .map((product) => (
                <li key={product.id} data-product={product.id} className="h-[clamp(24rem,calc(100svh-15rem),34rem)] w-[min(78vw,20rem)] shrink-0 snap-start desk:h-[clamp(25rem,calc(100svh-20rem),35rem)]">
                  <ProductCard product={product} dense={dense} />
                </li>
              ))}
          </ul>
        </div>

        <p id={SECTION_IDS.metrics} className="mx-auto w-full max-w-[1320px] px-5 text-sm text-[#062112]/70 sm:px-8">
          {brands.join(" · ")}
        </p>
      </div>
    </section>
  );
}
