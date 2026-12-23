/**
 * Textos alternativos de las fotos del catálogo.
 *
 * Una foto de producto o de tratamiento dice lo que el negocio dice de ella:
 * el nombre y, si existe, su descripción. No se inventa lo que se ve en la
 * imagen. Quien usa lector de pantalla recibe lo mismo que quien la ve.
 */
const MAX_ALT_LENGTH = 140;

function clean(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–]+$/, "")}…`;
}

function sentence(text: string): string {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

/** «<prefijo> <nombre>. <descripción>», sin pasar de ~140 caracteres. */
export function describedAlt(prefix: string, name: string, description?: string | null): string {
  const subject = clean(name);
  const head = `${prefix} ${subject}`.trim();
  const detail = clean(description);
  if (!detail) return shorten(head, MAX_ALT_LENGTH);
  const room = MAX_ALT_LENGTH - sentence(head).length - 1;
  // Si el nombre ya ocupa casi todo el espacio, la descripción no cabe con sentido.
  if (room < 24) return shorten(head, MAX_ALT_LENGTH);
  return `${sentence(head)} ${shorten(detail, room)}`;
}

/** Foto de un producto: nombre, marca si la hay y descripción. */
export function productAlt(name: string, description?: string | null, brand?: string | null): string {
  const label = clean(brand) ? `${clean(name)} de ${clean(brand)}` : clean(name);
  return describedAlt("Producto:", label, description);
}

/** Foto de un tratamiento: nombre y la frase que lo describe. */
export function treatmentAlt(name: string, description?: string | null): string {
  return describedAlt("Tratamiento:", name, description);
}

/** Pie de las fotos de antes y después de una historia publicada. */
export function beforeAfterAlt(state: "before" | "after", treatment: string): string {
  const when = state === "before" ? "antes" : "después";
  return `Cabello de una clienta ${when} del tratamiento ${clean(treatment)}`;
}

/** Una sola marca, o null si hay varias o ninguna (no se adivina cuál sale en la foto). */
export function singleBrand(brands: ReadonlyArray<string | null | undefined>): string | null {
  const unique = [...new Set(brands.map((brand) => clean(brand)).filter(Boolean))];
  return unique.length === 1 ? unique[0] : null;
}
