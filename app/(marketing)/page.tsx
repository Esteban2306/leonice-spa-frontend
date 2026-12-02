import type { Metadata } from "next";

import { JsonLd } from "@/src/components/seo/json-ld";
import { getTreatmentFits, getTreatmentVideos } from "@/src/features/home/data";
import { HomePage } from "@/src/features/home/home-page";
import { getBusinessHours } from "@/src/features/landing/api/business-hours";
import {
  getFeaturedLandingProducts,
  getLandingCatalog,
  getLandingProducts,
} from "@/src/features/landing/api/landing-catalog";
import { getLandingStories } from "@/src/features/landing/api/landing-testimonials";
import { groupOpeningHours } from "@/src/features/landing/lib/opening-hours";
import { pageMetadata } from "@/src/features/landing/lib/seo";
import { SPA_NAME } from "@/src/features/landing/lib/site-config";
import { localBusinessJsonLd, websiteJsonLd } from "@/src/features/landing/lib/structured-data";

// Sin `revalidate` propio: lo gobiernan los tiempos de los datos (src/lib/cache/revalidate.ts).

const home = pageMetadata({
  title: `${SPA_NAME} · Tratamientos capilares en Granada, Meta`,
  path: "/",
});

export const metadata: Metadata = {
  ...home,
  title: { absolute: `${SPA_NAME} · Tratamientos capilares en Granada, Meta` },
};

export default async function MarketingHomePage() {
  const [catalog, products, featuredProducts, videos, businessHours, fits, stories] = await Promise.all([
    getLandingCatalog(),
    getLandingProducts(),
    getFeaturedLandingProducts(),
    getTreatmentVideos(),
    getBusinessHours(),
    getTreatmentFits(),
    getLandingStories(),
  ]);
  return (
    <>
      <JsonLd data={localBusinessJsonLd(businessHours)} />
      <JsonLd data={websiteJsonLd()} />
      <HomePage
        catalog={catalog}
        products={products}
        featuredProducts={featuredProducts}
        videos={videos}
        fits={fits}
        stories={stories}
        hours={businessHours ? groupOpeningHours(businessHours) : null}
      />
    </>
  );
}
