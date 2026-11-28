"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";

import { BrandLoader } from "@/src/components/brand/brand-loader";
import type { Category } from "@/src/features/admin/types/categories.types";
import type { Treatment } from "@/src/features/admin/types/treatments.types";

import {
  priceRangeLabel,
  searchTreatments,
  treatmentDuration,
} from "../../lib/booking";
import { MAX_SERVICES } from "../../lib/booking-wizard";
import { ErrorBox, OptionButton, WIZARD_INPUT } from "./wizard-parts";

interface ServiceStepProps {
  categories: readonly Category[];
  treatments: readonly Treatment[];
  selection: readonly string[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onToggle: (treatmentId: string) => void;
}

export function ServiceStep({
  categories,
  treatments,
  selection,
  isLoading,
  isError,
  onRetry,
  onToggle,
}: ServiceStepProps) {
  const [categoryId, setCategoryId] = useState<string | null>(
    () =>
      treatments.find((treatment) => treatment.id === selection[0])
        ?.categoryId ?? null,
  );
  const [query, setQuery] = useState("");

  if (isError) {
    return (
      <ErrorBox
        message="No pudimos cargar los servicios."
        actionLabel="Intentar otra vez"
        onAction={onRetry}
      />
    );
  }
  if (isLoading) {
    return <BrandLoader variant="compact" label="Cargando servicios…" />;
  }

  const currentId = categoryId ?? categories[0]?.id ?? null;
  const isSearching = query.trim() !== "";
  const active = treatments.filter((treatment) => treatment.isActive);
  const visible = isSearching
    ? searchTreatments(active, categories, query)
    : active.filter((treatment) => treatment.categoryId === currentId);
  const isFull = selection.length >= MAX_SERVICES;

  return (
    <>
      <p className="font-sans text-base text-secondary/80">
        Puedes tocar varios: se hacen a la misma hora.
      </p>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-secondary/70"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Buscar servicio"
          placeholder="Buscar servicio"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            // Escape borra la búsqueda; sin texto, cierra el modal como siempre.
            if (event.key !== "Escape" || query === "") return;
            event.preventDefault();
            event.stopPropagation();
            setQuery("");
          }}
          className={`${WIZARD_INPUT} pl-12`}
        />
      </div>

      <div
        role="group"
        aria-label="Categoría"
        className={isSearching ? "hidden" : "flex flex-wrap gap-2"}
      >
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={category.id === currentId}
            onClick={() => setCategoryId(category.id)}
            className={`min-h-11 cursor-pointer rounded-full border px-4 font-sans text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
              category.id === currentId
                ? "border-secondary bg-secondary text-primary"
                : "border-secondary/25 bg-white text-secondary hover:bg-quaternary/25"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {visible.length === 0 && (
          <p className="font-sans text-base text-secondary/80">
            {isSearching
              ? "No hay servicios con ese nombre."
              : "Esta categoría no tiene servicios activos."}
          </p>
        )}
        {visible.map((treatment) => {
          const price = priceRangeLabel(treatment);
          const categoryName = isSearching
            ? categories.find((c) => c.id === treatment.categoryId)?.name
            : undefined;
          return (
            <OptionButton
              key={treatment.id}
              title={treatment.name}
              detail={[
                categoryName,
                `${treatmentDuration(treatment)} min`,
                price,
              ]
                .filter(Boolean)
                .join(" · ")}
              selected={selection.includes(treatment.id)}
              onClick={() => {
                setCategoryId(treatment.categoryId);
                onToggle(treatment.id);
              }}
            />
          );
        })}
      </div>
      {selection.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Servicios elegidos">
          {selection.map((treatmentId) => {
            const name = treatments.find((t) => t.id === treatmentId)?.name;
            return (
              <li
                key={treatmentId}
                className="flex items-center justify-between gap-2 rounded-2xl bg-quaternary/40 py-1 pl-4 pr-1 font-sans text-base text-secondary"
              >
                {name}
                <button
                  type="button"
                  onClick={() => onToggle(treatmentId)}
                  aria-label={`Quitar ${name ?? "servicio"}`}
                  className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-secondary/10"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {isFull && (
        <p role="status" className="font-sans text-sm text-secondary/80">
          Llegaste al máximo de {MAX_SERVICES} servicios por cita.
        </p>
      )}
    </>
  );
}
