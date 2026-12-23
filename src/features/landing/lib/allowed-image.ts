import { isAccountUrl } from "@/src/lib/images/cloudinary-account";

export function allowedImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return isAccountUrl(url) ? url : null;
}
