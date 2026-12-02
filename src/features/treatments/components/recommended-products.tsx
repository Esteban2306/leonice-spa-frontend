import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { allowedImageUrl } from "@/src/features/landing/lib/allowed-image";
import { formatPesos } from "@/src/features/landing/lib/format";
import { PRODUCTS_PAGE } from "@/src/features/landing/lib/catalog-links";
import type { ShowcaseTreatmentDetail } from "@/src/features/treatments/api/showcase.types";

interface RecommendedProductsProps {
  products: ShowcaseTreatmentDetail["recommendedProducts"];
  treatmentName: string;
}

/** Productos del catálogo que el spa asocia a este tratamiento; una fila baja, no una sección. */
export function RecommendedProducts({ products, treatmentName }: RecommendedProductsProps) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="en-casa" className="px-5 pb-16 sm:px-8 sm:pb-20">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 border-t border-[#BF9250]/25 pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <div className="flex flex-col gap-0.5">
            <h2 id="en-casa" className="font-heading text-[clamp(1.5rem,2.4vw,1.875rem)] leading-tight text-[#062112]">
              Para seguir en casa
            </h2>
            <p className="font-sans text-sm text-[#062112]/70">Productos asociados a {treatmentName}.</p>
          </div>
          <Link
            href={PRODUCTS_PAGE}
            className="font-sans text-sm font-bold text-[#062112] underline decoration-[#BF9250] decoration-2 underline-offset-[6px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BF9250]"
          >
            Ver todos los productos
          </Link>
        </div>
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const image = allowedImageUrl(product.imageUrl);
            return (
              <li key={product.slug} className="border-b border-[#BF9250]/20 sm:border-b-0">
                <Link
                  href={`${PRODUCTS_PAGE}/${product.slug}`}
                  className="group/rec grid grid-cols-[3rem_minmax(0,1fr)_auto] items-start gap-3 rounded-2xl py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF9250]"
                >
                  <span className="relative size-12 overflow-hidden rounded-xl bg-[#EDE3D0]">
                    {image && <Image src={image} alt="" fill sizes="48px" className="object-contain p-1" />}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 block font-sans text-[0.9375rem] font-bold leading-snug text-[#062112] underline-offset-4 group-hover/rec:underline">
                      {product.name}
                    </span>
                    {product.priceFromPesos !== null && (
                      <span className="block font-sans text-sm tabular-nums text-[#062112]/70">
                        Desde {formatPesos(product.priceFromPesos)}
                      </span>
                    )}
                  </span>
                  <ArrowUpRight
                    className="size-4 text-[#062112]/60 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/rec:-translate-y-0.5 group-hover/rec:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
