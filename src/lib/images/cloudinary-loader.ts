import type { ImageLoaderProps } from "next/image";

const CLOUDINARY_PREFIX = "https://res.cloudinary.com/";
const IMAGE_UPLOAD = "/image/upload/";
const VIDEO_UPLOAD = "/video/upload/";
const VERSION_SEGMENT = /^v\d+$/;

export const MAX_DELIVERY_WIDTH = 1280;
export const MOBILE_VIDEO_WIDTH = 720;
export const MOBILE_BREAKPOINT = 768;
const POSTER_OFFSET = "89p";

function withTransformation(
  src: string,
  upload: string,
  transformation: string,
): string | null {
  if (!src.startsWith(CLOUDINARY_PREFIX)) return null;
  const uploadAt = src.indexOf(upload);
  if (uploadAt === -1) return null;
  const head = src.slice(0, uploadAt + upload.length);
  const segments = src.slice(head.length).split("/");
  const versionAt = segments.findIndex((segment) =>
    VERSION_SEGMENT.test(segment),
  );
  segments.splice(versionAt === -1 ? 0 : versionAt, 0, transformation);
  return head + segments.join("/");
}

function deliveryWidth(width: number): number {
  return Math.min(Math.max(Math.round(width), 1), MAX_DELIVERY_WIDTH);
}

export function cloudinaryDelivery(src: string, width: number): string {
  return (
    withTransformation(
      src,
      IMAGE_UPLOAD,
      `f_auto,q_auto,c_limit,w_${deliveryWidth(width)}`,
    ) ?? src
  );
}

/** Anchos de las portadas: los mismos de `images.deviceSizes`, para no multiplicar transformaciones. */
export const COVER_WIDTHS = [480, 768, 1080] as const;

/** Proporción de las portadas de tratamiento (vertical, como el video). */
export const COVER_ASPECT = "9:16";

function coverAt(src: string, width: number): string {
  return (
    // c_lfill recorta a 9:16 sin ampliar: una foto chica no se estira ni se pixela.
    withTransformation(src, IMAGE_UPLOAD, `f_auto,q_auto:best,c_lfill,ar_${COVER_ASPECT.replace(":", "_")},g_auto,w_${width}`) ??
    src
  );
}

export interface CoverSource {
  src: string;
  srcSet: string | undefined;
}

/** Portada 9:16 con varios anchos para que cada pantalla baje solo el que necesita. */
export function cloudinaryCover(src: string): CoverSource {
  if (!src.startsWith(CLOUDINARY_PREFIX) || !src.includes(IMAGE_UPLOAD)) return { src, srcSet: undefined };
  return {
    src: coverAt(src, COVER_WIDTHS[1]),
    srcSet: COVER_WIDTHS.map((width) => `${coverAt(src, width)} ${width}w`).join(", "),
  };
}

export function cloudinaryVideo(src: string, width: number): string {
  return (
    withTransformation(
      src,
      VIDEO_UPLOAD,
      `f_auto,q_auto,vc_auto,c_limit,w_${deliveryWidth(width)}`,
    ) ?? src
  );
}

export function cloudinaryVideoPoster(
  src: string,
  width: number,
): string | null {
  const poster = withTransformation(
    src,
    VIDEO_UPLOAD,
    `so_${POSTER_OFFSET},f_auto,q_auto,c_limit,w_${deliveryWidth(width)}`,
  );
  return poster ? poster.replace(/\.[a-z0-9]+(\?.*)?$/i, ".jpg") : null;
}

export function videoWidthFor(viewportWidth: number): number {
  return viewportWidth < MOBILE_BREAKPOINT
    ? MOBILE_VIDEO_WIDTH
    : MAX_DELIVERY_WIDTH;
}

export function videoPoster(
  videoUrl: string,
  posterUrl: string | null,
  width: number,
): string | undefined {
  const lastFrame = cloudinaryVideoPoster(videoUrl, width);
  if (lastFrame) return lastFrame;
  return posterUrl ? cloudinaryDelivery(posterUrl, width) : undefined;
}

export default function imageLoader({ src, width }: ImageLoaderProps): string {
  if (src.startsWith("/") && !src.startsWith("//")) {
    return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  }
  return cloudinaryDelivery(src, width);
}
