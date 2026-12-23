"use client";

import { useId, useState, type DragEvent } from "react";
import Image from "next/image";
import { ImagePlus, Trash2, Upload } from "lucide-react";

import { cn } from "@/lib/utils";
import { toastError, toastInfo } from "@/src/features/admin/feedback/admin-toast";
import {
  ACCEPTED_IMAGE_TYPES,
  isOptimizableImage,
  validateImageFile,
} from "@/src/features/admin/products/lib/product-catalog";
import { COVER_FORMAT_HINT, coverFormatWarnings, readImageSize } from "@/src/features/admin/services/lib/cover-format";
import { BrandLoader } from "@/src/components/brand/brand-loader";

interface TreatmentPhotoSlotProps {
  treatmentName: string;
  imageUrl: string | null;
  isUploading: boolean;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

export function TreatmentPhotoSlot({
  treatmentName,
  imageUrl,
  isUploading,
  onUpload,
  onRemove,
}: TreatmentPhotoSlotProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);

  const accept = (file: File | undefined) => {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      toastError("No se pudo usar esa foto", new Error(problem));
      return;
    }
    // Avisa si la foto no es 9:16 o es chica, pero la deja subir: decide quien administra.
    void readImageSize(file).then((size) => {
      const warnings = size ? coverFormatWarnings(size.width, size.height) : [];
      if (warnings.length > 0) toastInfo("Revisa el formato de la foto", warnings.join(" "));
      onUpload(file);
    });
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    accept(event.dataTransfer.files[0]);
  };

  // `relative` anchors the visually hidden file input here, as in the video slot: otherwise
  // opening the picker scrolls the whole drawer out of place.
  return (
    <div className="relative flex flex-col gap-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!isUploading) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          // Moving over a child fires dragleave on the box: only reset when the pointer really left.
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={onDrop}
        className={cn(
          "relative aspect-[9/16] w-full max-w-[11rem] overflow-hidden rounded-[1.25rem] border border-tertiary/30 bg-secondary transition-shadow",
          isDragging && "ring-2 ring-quaternary",
        )}
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            unoptimized={!isOptimizableImage(imageUrl)}
            alt={`Foto de portada del tratamiento ${treatmentName}`}
            fill
            sizes="176px"
            className="object-cover"
          />
        ) : (
          <label
            htmlFor={inputId}
            className={cn(
              "grid size-full cursor-pointer place-items-center bg-[repeating-linear-gradient(135deg,rgba(224,188,135,0.12)_0_1px,transparent_1px_12px)] p-6 text-center transition-colors",
              isDragging && "bg-quaternary/20",
              isUploading && "cursor-wait",
            )}
          >
            <span className="flex flex-col items-center gap-2 text-quaternary">
              <ImagePlus aria-hidden="true" className="size-7" strokeWidth={1.5} />
              <span className="font-sans text-sm text-primary">Arrastra la foto aquí</span>
              <span className="font-sans text-xs text-primary/60">Vertical 9:16 · hasta 5 MB</span>
            </span>
          </label>
        )}
        {isUploading && (
          <span className="absolute inset-0 grid place-items-center bg-secondary/70 text-primary backdrop-blur-[1px]">
            <span className="flex flex-col items-center gap-2 font-sans text-sm">
              <BrandLoader variant="inline" tone="dark" decorative className="size-7" />
              Subiendo foto…
            </span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          disabled={isUploading}
          className="peer sr-only"
          aria-label={imageUrl ? `Cambiar foto de ${treatmentName}` : `Subir foto de ${treatmentName}`}
          onChange={(event) => {
            accept(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <label
          htmlFor={inputId}
          className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-tertiary/50 px-4 font-sans text-sm text-secondary transition-colors hover:bg-quaternary/25 peer-focus-visible:ring-2 peer-focus-visible:ring-tertiary",
            isUploading && "pointer-events-none opacity-50",
          )}
        >
          <Upload className="size-4" strokeWidth={1.8} aria-hidden="true" />
          {imageUrl ? "Cambiar foto" : "Subir foto"}
        </label>
        {imageUrl && (
          <button
            type="button"
            disabled={isUploading}
            onClick={onRemove}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 font-sans text-sm text-secondary/70 transition-colors hover:bg-secondary/5 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="size-4" strokeWidth={1.8} aria-hidden="true" />
            Quitar foto
          </button>
        )}
      </div>
      <p className="font-sans text-xs text-secondary/70">
        {COVER_FORMAT_HINT} Es la portada de la tarjeta; el video se reproduce encima al pasar el mouse.
      </p>
    </div>
  );
}
