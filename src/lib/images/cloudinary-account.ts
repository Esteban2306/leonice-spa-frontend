/**
 * Cuenta de Cloudinary de la que se aceptan imágenes y videos.
 *
 * Se lee de `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` para que un cambio de cuenta sea
 * solo de configuración. Si no está definida se usa la cuenta actual: así un
 * despliegue sin la variable sigue mostrando las fotos en vez de quedarse sin ellas.
 */
const DEFAULT_CLOUD_NAME = "exyhq5ry";

const configured = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

export const CLOUDINARY_CLOUD_NAME =
  configured && /^[a-z0-9_-]+$/i.test(configured) ? configured : DEFAULT_CLOUD_NAME;

export const CLOUDINARY_HOST = "res.cloudinary.com";
export const CLOUDINARY_ACCOUNT_PATH = `/${CLOUDINARY_CLOUD_NAME}/`;
export const CLOUDINARY_VIDEO_PREFIX = `https://${CLOUDINARY_HOST}${CLOUDINARY_ACCOUNT_PATH}video/upload/`;

/** true solo para https en res.cloudinary.com y dentro de la cuenta configurada. */
export function isAccountUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === CLOUDINARY_HOST &&
      parsed.pathname.startsWith(CLOUDINARY_ACCOUNT_PATH)
    );
  } catch {
    return false;
  }
}
