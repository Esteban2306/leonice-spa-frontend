import { CLOUDINARY_VIDEO_PREFIX } from "@/src/lib/images/cloudinary-account";
import { allowedImageUrl } from "@/src/features/landing/lib/allowed-image";
import { REVALIDATE_SECONDS } from "@/src/lib/cache/revalidate";

export interface TreatmentVideo {
  id: string;
  name: string;
  videoUrl: string;
  posterUrl: string | null;
}

interface ApiVideoTreatment {
  id: string;
  name: string;
  isActive: boolean;
  videoUrl: string | null;
  posterUrl: string | null;
}

const TIMEOUT_MS = 4000;

export async function getTreatmentVideos(): Promise<TreatmentVideo[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return [];
  try {
    const response = await fetch(`${apiUrl}/treatments`, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return [];
    const payload = (await response.json()) as ApiVideoTreatment[] | { data: ApiVideoTreatment[] };
    const list = Array.isArray(payload) ? payload : payload.data;
    return list.flatMap((item) =>
      item.isActive && item.videoUrl?.startsWith(CLOUDINARY_VIDEO_PREFIX)
        ? [
            {
              id: item.id,
              name: item.name,
              videoUrl: item.videoUrl,
              posterUrl: allowedImageUrl(item.posterUrl),
            },
          ]
        : [],
    );
  } catch {
    return [];
  }
}

/** «Te sirve si…»: los casos que el spa describió para cada tratamiento. */
export async function getTreatmentFits(): Promise<Record<string, string[]>> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return {};
  try {
    const response = await fetch(`${apiUrl}/treatments`, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return {};
    type Item = { id: string; idealFor?: string[] | null };
    const payload = (await response.json()) as Item[] | { data: Item[] };
    const list = Array.isArray(payload) ? payload : payload.data;
    return Object.fromEntries(list.map((item) => [item.id, item.idealFor ?? []]));
  } catch {
    return {};
  }
}
