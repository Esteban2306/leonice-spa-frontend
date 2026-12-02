import { Fragment } from "react";

import { SkipLink } from "@/src/components/ui/skip-link";
import type { LandingCatalog, LandingProduct, StoryItem } from "@/src/features/landing/content/landing-content";
import type { OpeningHoursRow } from "@/src/features/landing/lib/opening-hours";
import { landingProductHref, landingTreatmentHref } from "@/src/features/landing/lib/catalog-links";
import { LandingNavbar } from "@/src/features/landing/navbar/landing-navbar";
import { LandingFooter } from "@/src/features/landing/sections/landing-footer";
import { productBrands } from "./catalog-figures";
import type { TreatmentVideo } from "./data";
import { HomeDock } from "./dock";
import { HomeHero } from "./hero";
import { HomeProducts } from "./products";
import { HomePromise } from "./promise";
import { HomeRitual } from "./ritual";
import { SectionBlend } from "./section-fade";
import { HomeTransformations } from "./transformations";
import { HomeTreatments } from "./treatments";
import { cloudinaryVideoPoster } from "@/src/lib/images/cloudinary-loader";
import { HomeVisit } from "./visit";
import { PageLight } from "./page-light";
import { ProductFlight } from "./product-flight";
import { ScreenRest } from "./screen-rest";
import { SectionScenes } from "./section-scenes";

import "@/src/features/landing/landing.css";
import "@/src/features/landing/sunlight.css";
import "./home.css";
import "./performance.css";

export function HomePage({
  catalog,
  products,
  featuredProducts,
  videos,
  hours,
  fits,
  stories,
}: {
  catalog: LandingCatalog;
  products: LandingProduct[];
  featuredProducts: LandingProduct[];
  videos: TreatmentVideo[];
  hours: OpeningHoursRow[] | null;
  fits: Record<string, string[]>;
  stories: StoryItem[];
}) {
  // Paso de productos: envases recortados de los destacados, sin accesorios.
  const ritualProducts = [...featuredProducts, ...products]
    .filter((product, index, list) => list.findIndex((other) => other.id === product.id) === index)
    .filter((product) => !product.variants.every((variant) => variant.brand === "Accesorios"))
    .flatMap((product) =>
      product.image ? [{ id: product.id, name: product.name, href: landingProductHref(product), image: product.image }] : [],
    )
    .slice(0, 3);
  // Todos los procedimientos pasan por los paneles.
  const panels = catalog.all.map((treatment) => {
      const video = videos.find((item) => item.id === treatment.id);
      return {
        id: treatment.id,
        name: treatment.name,
        href: landingTreatmentHref(treatment),
        priceFromThousands: treatment.promotion?.priceFromThousands ?? treatment.priceFromThousands,
        durationMinutes: treatment.durationMinutes,
        video: video ? { url: video.videoUrl, posterUrl: video.posterUrl } : null,
        image: treatment.image,
      };
    });
  // Foto fija de cada procedimiento: hoy sale de un fotograma de su video, sin reproducirlo.
  const stills = Object.fromEntries(
    videos.flatMap((video) => {
      const still = cloudinaryVideoPoster(video.videoUrl, 640) ?? video.posterUrl;
      return still ? [[video.id, still]] : [];
    }),
  );
  // Cada color es el fondo de su sección; con él se arma la luz que la une a la anterior.
  const sections = [
    { key: "ritual", color: "#FDF8F1", node: <HomeRitual products={ritualProducts} /> },
    featuredProducts.length > 0 && {
      key: "products",
      color: "#FDF8F1",
      node: <HomeProducts products={featuredProducts} total={products.length} brands={productBrands(products)} />,
    },
    catalog.all.length > 0 && { key: "treatments", color: "#062112", node: <HomeTreatments catalog={catalog} fits={fits} stills={stills} /> },
    { key: "stories", color: "#EDE3D0", node: <HomeTransformations stories={stories} /> },
    { key: "promise", color: "#0B2C1A", node: <HomePromise /> },
    { key: "visit", color: "#E0BC87", node: <HomeVisit hours={hours} /> },
  ].filter((section) => section !== false);
  return (
    <div className="landing relative isolate">
      <SkipLink />
      <LandingNavbar categories={catalog.categories} products={products} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <HomeHero panels={panels} />
        {sections.map((section, index) => (
          <Fragment key={section.key}>
            {/* El hero ya termina en el color de la primera sección. */}
            {index > 0 && <SectionBlend from={sections[index - 1].color} to={section.color} />}
            {section.node}
          </Fragment>
        ))}
        {/* La última sección también se disuelve en el pie. */}
        <SectionBlend from={sections[sections.length - 1].color} to="#062112" />
      </main>
      <LandingFooter hours={hours} />
      <HomeDock />
      <PageLight />
      <SectionScenes />
      <ScreenRest />
      {/* El primer envase del estante es el mismo de la primera tarjeta de productos. */}
      {ritualProducts[0] && <ProductFlight productId={ritualProducts[0].id} />}
    </div>
  );
}
