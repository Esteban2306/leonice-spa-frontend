import { productAlt } from "@/src/lib/images/alt-text";
import { MediaFrame } from "@/src/features/landing/components/media-frame";

interface ProductMediaProps {
  imageUrl: string | null;
  name: string;
  /** Descripción del producto: acompaña al nombre en el texto alternativo. */
  description?: string | null;
  brand?: string | null;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function ProductMedia({ imageUrl, name, description, brand, sizes, priority = false, className = "" }: ProductMediaProps) {
  return (
    <div className={`bezel ${className}`}>
      <MediaFrame
        src={imageUrl}
        alt={productAlt(name, description, brand)}
        hint={`Foto de producto: ${name}`}
        sizes={sizes}
        priority={priority}
        className="bezel-core lit aspect-[4/5] w-full [--lift:16px]"
        imageClassName="!object-contain p-6"
      />
    </div>
  );
}
