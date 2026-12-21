import { Fragment, type JSX } from "react";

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
import { heroPicks } from "./hero-picks";
import { HomeProducts } from "./products";
import { HomePromise } from "./promise";
import { HomeRitual } from "./ritual";
import { SectionBlend } from "./section-fade";
import { publishedStories, seamBetween, type SectionKey } from "./seams";
import { SectionSeam } from "./section-seam";
import { HomeTransformations } from "./transformations";
import { HomeTreatments } from "./treatments";
import { cloudinaryDelivery, cloudinaryVideoPoster } from "@/src/lib/images/cloudinary-loader";
import { HomeVisit } from "./visit";
import { PageLight } from "./page-light";
import { pinFirst } from "./pinned-products";
import { ProductFlight } from "./product-flight";
import { ScreenRest } from "./screen-rest";
import { SectionScenes } from "./section-scenes";

import "@/src/features/landing/landing.css";
import "@/src/features/landing/sunlight.css";
import "./home.css";
import "./spine.css";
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
  const showcase = pinFirst(featuredProducts, products);
  const ritualProducts = [...showcase, ...products]
    .filter((product, index, list) => list.findIndex((other) => other.id === product.id) === index)
    .filter((product) => !product.variants.every((variant) => variant.brand === "Accesorios"))
    .flatMap((product) =>
      product.image ? [{ id: product.id, name: product.name, href: landingProductHref(product), image: product.image }] : [],
    )
    .slice(0, 3);
  // Los tres que se enlazan en el paso de descanso, en este orden.
  const popular = ["alisado", "color-terapia", "terapia-de-rehabilitacion"].flatMap((slug) => {
    const treatment = catalog.all.find((item) => item.slug === slug);
    return treatment ? [{ id: treatment.id, name: treatment.name, href: landingTreatmentHref(treatment) }] : [];
  });
  // Foto fija de cada procedimiento: hoy sale de un fotograma de su video, sin reproducirlo.
  const stills = Object.fromEntries(
    videos.flatMap((video) => {
      const still = cloudinaryVideoPoster(video.videoUrl, 640) ?? video.posterUrl;
      return still ? [[video.id, still]] : [];
    }),
  );
  const cards = heroPicks(catalog.all).map((treatment) => ({
    id: treatment.id,
    name: treatment.name,
    href: landingTreatmentHref(treatment),
    priceFromThousands: treatment.promotion?.priceFromThousands ?? treatment.priceFromThousands,
    durationMinutes: treatment.durationMinutes,
    thumb: treatment.image ? cloudinaryDelivery(treatment.image, 160) : (stills[treatment.id] ?? null),
  }));
  const looks = publishedStories(stories);
  // Sin historias, la promesa pasa a piedra clara para no juntar dos verdes.
  const tone = looks.length > 0 ? "forest" : "stone";
  // Cada color es el fondo de su sección; con él se arma la unión con la anterior.
  const sections = [
    { key: "ritual", color: "#FDF8F1", node: <HomeRitual products={ritualProducts} treatments={popular} /> },
    showcase.length > 0 && {
      key: "products",
      color: "#FDF8F1",
      node: <HomeProducts products={showcase} total={products.length} brands={productBrands(products)} />,
    },
    catalog.all.length > 0 && { key: "treatments", color: "#062112", node: <HomeTreatments catalog={catalog} fits={fits} stills={stills} /> },
    looks.length > 0 && { key: "stories", color: "#EDE3D0", node: <HomeTransformations stories={looks} /> },
    // Empieza en su tono y termina en el verde de las hebras.
    { key: `promise-${tone}`, top: tone === "forest" ? "#0B2C1A" : "#EDE3D0", color: "#062112", node: <HomePromise tone={tone} /> },
    { key: "visit", color: "#E0BC87", node: <HomeVisit hours={hours} /> },
  ].filter((section): section is { key: SectionKey; color: string; top?: string; node: JSX.Element } => section !== false);
  return (
    <div className="landing relative isolate">
      <SkipLink />
      <LandingNavbar categories={catalog.categories} products={products} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <HomeHero cards={cards} />
        {sections.map((section, index) => {
          // La primera llega desde el hero, que ya termina en su mismo color.
          const previous = sections[index - 1] ?? { key: "hero" as const, color: section.color };
          return (
            <Fragment key={section.key}>
              <SectionSeam kind={seamBetween(previous.key, section.key)} from={previous.color} to={section.top ?? section.color} />
              {section.node}
            </Fragment>
          );
        })}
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
