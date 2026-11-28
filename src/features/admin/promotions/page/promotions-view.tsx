import {
  BusinessPageHeader,
  HEADER_PRIMARY,
} from "@/src/features/admin/components/business-page-header";
import { Plus } from "lucide-react";

import { PromotionsSection } from "@/src/features/admin/services/components/promotions-section";
import type { Promotion } from "@/src/features/admin/types/promotions.types";

import {
  PROMOTION_DOMAIN_FILTERS,
  PROMOTION_FILTERS,
  type PromotionDomainFilter,
  type PromotionFilter,
} from "../lib/promotions-page";

interface PromotionsViewProps {
  promotions: readonly Promotion[];
  counts: Record<PromotionFilter, number>;
  filter: PromotionFilter;
  domain: PromotionDomainFilter;
  onDomainChange: (domain: PromotionDomainFilter) => void;
  isLoading: boolean;
  isError: boolean;
  nowMs: number;
  onFilterChange: (filter: PromotionFilter) => void;
  onCreate: () => void;
  onEdit: (promotion: Promotion) => void;
  onDeactivate: (promotion: Promotion) => void;
  onDelete: (promotion: Promotion) => void;
  onRetry: () => void;
}

export function PromotionsView(props: PromotionsViewProps) {
  return (
    <main className="min-h-full bg-primary">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 p-5 sm:p-6 lg:p-8">
        <BusinessPageHeader
          title="Promociones"
          description="Descuentos por unos días. El asistente de WhatsApp los ofrece al instante."
          topic="promotions"
        >
          <button
            type="button"
            data-tour="create"
            onClick={props.onCreate}
            className={HEADER_PRIMARY}
          >
            <Plus className="size-5" strokeWidth={2} aria-hidden="true" />
            Nueva promoción
          </button>
        </BusinessPageHeader>

        <div
          role="group"
          aria-label="Tipo de promoción"
          className="flex flex-wrap gap-2"
        >
          {PROMOTION_DOMAIN_FILTERS.map((option) => {
            const selected = props.domain === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => props.onDomainChange(option.value)}
                className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 font-sans text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                  selected
                    ? "border-tertiary bg-tertiary text-secondary"
                    : "border-tertiary/40 text-secondary hover:bg-quaternary/25"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div
          role="tablist"
          aria-label="Estado de la promoción"
          className="flex flex-wrap gap-2"
        >
          {PROMOTION_FILTERS.map((option) => {
            const selected = props.filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => props.onFilterChange(option.value)}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 font-sans text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                  selected
                    ? "border-secondary bg-secondary text-primary"
                    : "border-tertiary/40 text-secondary hover:bg-quaternary/25"
                }`}
              >
                {option.label}
                <span className="tabular-nums opacity-70">
                  {props.counts[option.value]}
                </span>
              </button>
            );
          })}
        </div>

        {props.isError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-sans text-sm text-red-800"
          >
            No se pudieron cargar las promociones.
            <button
              type="button"
              onClick={props.onRetry}
              className="cursor-pointer rounded-full bg-red-700 px-4 py-1.5 text-white"
            >
              Reintentar
            </button>
          </div>
        )}

        <PromotionsSection
          promotions={props.promotions}
          isLoading={props.isLoading}
          nowMs={props.nowMs}
          showCreate={false}
          labelled
          emptyLabel={
            props.filter === "ALL"
              ? "Aún no hay promociones. Crea la primera con “Nueva promoción”."
              : "No hay promociones en este estado."
          }
          onCreate={props.onCreate}
          onEdit={props.onEdit}
          onDeactivate={props.onDeactivate}
          onDelete={props.onDelete}
        />
      </div>
    </main>
  );
}
