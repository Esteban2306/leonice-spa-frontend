/** Formato recomendado de la foto de portada de un tratamiento: vertical 9:16 (1080 × 1920). */
export const COVER_RATIO = 9 / 16;
export const COVER_MIN_WIDTH = 720;
const RATIO_TOLERANCE = 0.12;

export const COVER_FORMAT_HINT =
  "Vertical 9:16, por ejemplo 1080 × 1920 px, con el cabello en la parte de arriba. JPG, PNG o WebP de hasta 5 MB.";

/** Avisos (no bloquean) sobre una foto de portada según su tamaño en píxeles. */
export function coverFormatWarnings(width: number, height: number): string[] {
  if (width <= 0 || height <= 0) return [];
  const warnings: string[] = [];
  const ratio = width / height;
  if (Math.abs(ratio - COVER_RATIO) / COVER_RATIO > RATIO_TOLERANCE) {
    warnings.push(
      ratio > COVER_RATIO
        ? "La foto es más ancha que 9:16: se recortarán los lados en el sitio."
        : "La foto es más alta que 9:16: se recortará arriba y abajo en el sitio.",
    );
  }
  if (width < COVER_MIN_WIDTH) {
    warnings.push(`La foto mide ${width} px de ancho: en pantallas nítidas se verá borrosa. Usa al menos ${COVER_MIN_WIDTH} px.`);
  }
  return warnings;
}

/** Lee el tamaño en píxeles de una imagen sin subirla; null si el navegador no la puede abrir. */
export function readImageSize(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    image.src = url;
  });
}
