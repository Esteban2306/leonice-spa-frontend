import type { Metadata } from "next";

import { HomePreview } from "@/src/features/home-preview/home-preview";
import {
  getTreatmentFits,
  getTreatmentVideos,
} from "@/src/features/home-preview/data";
import { getBusinessHours } from "@/src/features/landing/api/business-hours";
import {
  getFeaturedLandingProducts,
  getLandingCatalog,
  getLandingProducts,
} from "@/src/features/landing/api/landing-catalog";
import { getLandingStories } from "@/src/features/landing/api/landing-testimonials";
import { groupOpeningHours } from "@/src/features/landing/lib/opening-hours";

export const metadata: Metadata = {
  title: "Vista previa de la nueva portada",
  robots: { index: false, follow: false },
};

export default async function HomePreviewPage() {
  const [
    catalog,
    products,
    featuredProducts,
    videos,
    businessHours,
    fits,
    stories,
  ] = await Promise.all([
    getLandingCatalog(),
    getLandingProducts(),
    getFeaturedLandingProducts(),
    getTreatmentVideos(),
    getBusinessHours(),
    getTreatmentFits(),
    getLandingStories(),
  ]);
  return (
    <HomePreview
      catalog={catalog}
      products={products}
      featuredProducts={featuredProducts}
      videos={videos}
      fits={fits}
      stories={stories}
      hours={businessHours ? groupOpeningHours(businessHours) : null}
    />
  );
}
