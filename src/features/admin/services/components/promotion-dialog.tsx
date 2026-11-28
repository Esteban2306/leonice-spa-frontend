"use client";

import { useState } from "react";

import { ActionDialog } from "@/src/features/admin/components/reservation-actions/action-dialog";
import {
  StepDialog,
  StepSummary,
} from "@/src/features/admin/components/step-dialog";
import {
  ChoicePills,
  Field,
  INPUT_CLASS,
} from "@/src/features/admin/components/reservation-actions/form-controls";
import type {
  CreatePromotionRequest,
  Promotion,
} from "@/src/features/admin/types/promotions.types";

import {
  endOfBogotaDay,
  formatPromotionWindow,
  startOfBogotaDay,
  toBogotaDateKey,
} from "../lib/catalog";

export interface PromotionTargetOptions {
  treatment: { id: string; name: string } | null;
  category: { id: string; name: string };
}

export interface PromotionTargetChoices {
  categories: ReadonlyArray<{ id: string; name: string }>;
  treatments: ReadonlyArray<{ id: string; name: string; categoryId: string }>;
  productCategories?: ReadonlyArray<{ id: string; name: string }>;
  products?: ReadonlyArray<{
    id: string;
    name: string;
    kind: "SINGLE" | "COMBO";
    productCategoryId: string;
  }>;
}

interface PromotionDialogProps {
  open: boolean;
  target: PromotionTargetOptions | null;
  choices?: PromotionTargetChoices;
  promotion: Promotion | null;
  todayKey: string;
  onOpenChange: (open: boolean) => void;
  onSave: (data: CreatePromotionRequest) => Promise<boolean>;
}

type Scope = "TREATMENT" | "CATEGORY";
type Domain = "SERVICES" | "PRODUCTS";

function initialDomain(promotion: Promotion | null): Domain {
  return promotion?.productId || promotion?.productCategoryId
    ? "PRODUCTS"
    : "SERVICES";
}

function initialServiceCategory(
  promotion: Promotion | null,
  choices: PromotionTargetChoices | undefined,
): string {
  if (!promotion) return "";
  if (promotion.categoryId) return promotion.categoryId;
  return (
    choices?.treatments.find((item) => item.id === promotion.treatmentId)
      ?.categoryId ?? ""
  );
}

function initialProductCategory(
  promotion: Promotion | null,
  choices: PromotionTargetChoices | undefined,
): string {
  if (!promotion) return "";
  if (promotion.productCategoryId) return promotion.productCategoryId;
  return (
    promotion.product?.productCategoryId ??
    choices?.products?.find((item) => item.id === promotion.productId)
      ?.productCategoryId ??
    ""
  );
}

export function PromotionDialog({
  open,
  target: fixedTarget,
  choices,
  promotion,
  todayKey,
  onOpenChange,
  onSave,
}: PromotionDialogProps) {
  const [name, setName] = useState(promotion?.name ?? "");
  const [discount, setDiscount] = useState(
    promotion ? String(Number(promotion.discountPercentage)) : "",
  );
  const [from, setFrom] = useState(
    promotion ? toBogotaDateKey(promotion.startsAt) : todayKey,
  );
  const [to, setTo] = useState(
    promotion ? toBogotaDateKey(promotion.endsAt) : "",
  );
  const [scope, setScope] = useState<Scope>(
    promotion
      ? promotion.treatmentId
        ? "TREATMENT"
        : "CATEGORY"
      : fixedTarget?.treatment
        ? "TREATMENT"
        : "CATEGORY",
  );

  const [domain, setDomain] = useState<Domain>(initialDomain(promotion));
  const [pickedCategoryId, setPickedCategoryId] = useState(
    initialServiceCategory(promotion, choices),
  );
  const [pickedTreatmentId, setPickedTreatmentId] = useState(
    promotion?.treatmentId ?? "",
  );
  const [pickedProductCategoryId, setPickedProductCategoryId] = useState(
    initialProductCategory(promotion, choices),
  );
  const [pickedProductId, setPickedProductId] = useState(
    promotion?.productId ?? "",
  );
  const picksTarget = fixedTarget === null && choices !== undefined;
  const offersProducts =
    picksTarget && (choices?.productCategories?.length ?? 0) > 0;
  const forProducts = offersProducts && domain === "PRODUCTS";
  const pickedCategory = choices?.categories.find(
    (item) => item.id === pickedCategoryId,
  );
  const pickedTreatment = choices?.treatments.find(
    (item) => item.id === pickedTreatmentId,
  );
  const pickedProductCategory = choices?.productCategories?.find(
    (item) => item.id === pickedProductCategoryId,
  );
  const pickedProduct = choices?.products?.find(
    (item) => item.id === pickedProductId,
  );
  const target: PromotionTargetOptions | null = picksTarget
    ? pickedCategory
      ? {
          category: pickedCategory,
          treatment: pickedTreatment
            ? { id: pickedTreatment.id, name: pickedTreatment.name }
            : null,
        }
      : null
    : fixedTarget;
  const categoryTreatments =
    choices?.treatments.filter(
      (item) => item.categoryId === pickedCategoryId,
    ) ?? [];
  const categoryProducts =
    choices?.products?.filter(
      (item) => item.productCategoryId === pickedProductCategoryId,
    ) ?? [];
  const hasTarget = forProducts
    ? pickedProductCategory !== undefined
    : target !== null;

  const percentage = Number(discount.replace(",", "."));
  const isValidDiscount = percentage > 0 && percentage <= 100;
  const isValidRange = from !== "" && to !== "" && from <= to;
  const canSubmit =
    hasTarget && name.trim().length >= 2 && isValidDiscount && isValidRange;

  const title = promotion ? "Editar promoción" : "Nueva promoción";
  const submitLabel = promotion ? "Guardar promoción" : "Crear promoción";
  const save = () => {
    const common = {
      name: name.trim(),
      discountPercentage: percentage,
      startsAt: startOfBogotaDay(from),
      endsAt: endOfBogotaDay(to),
    };
    if (forProducts) {
      if (!pickedProductCategory) return Promise.resolve(false);
      return onSave({
        ...common,
        ...(pickedProduct
          ? { productId: pickedProduct.id }
          : { productCategoryId: pickedProductCategory.id }),
      });
    }
    if (!target) return Promise.resolve(false);
    const useTreatment =
      (picksTarget || scope === "TREATMENT") && target.treatment;
    return onSave({
      ...common,
      ...(useTreatment
        ? { treatmentId: target.treatment?.id }
        : { categoryId: target.category.id }),
    });
  };
  const targetFields = (
    <>
      {offersProducts && (
        <Field label="Promoción para">
          <ChoicePills<Domain>
            ariaLabel="Tipo de promoción"
            value={domain}
            onChange={setDomain}
            options={[
              { value: "SERVICES", label: "Servicios" },
              { value: "PRODUCTS", label: "Productos y kits" },
            ]}
          />
        </Field>
      )}
      {forProducts && (
        <>
          <Field
            label="Categoría de productos"
            htmlFor="promotion-product-category"
          >
            <select
              id="promotion-product-category"
              value={pickedProductCategoryId}
              onChange={(event) => {
                setPickedProductCategoryId(event.target.value);
                setPickedProductId("");
              }}
              className={INPUT_CLASS}
            >
              <option value="">Elige una categoría</option>
              {choices?.productCategories?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Aplica a" htmlFor="promotion-product">
            <select
              id="promotion-product"
              value={pickedProductId}
              disabled={pickedProductCategoryId === ""}
              onChange={(event) => setPickedProductId(event.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">
                {pickedProductCategory
                  ? `Todos los productos de ${pickedProductCategory.name}`
                  : "Primero elige la categoría"}
              </option>
              {categoryProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.kind === "COMBO"
                    ? `${product.name} · kit`
                    : product.name}
                </option>
              ))}
            </select>
          </Field>
          {pickedProduct?.kind === "COMBO" && (
            <p className="font-sans text-xs text-secondary/70">
              En un kit el descuento se aplica sobre el precio del kit, y el
              asistente recalcula cuánto ahorra frente a comprar cada producto.
            </p>
          )}
        </>
      )}
      {picksTarget && !forProducts && (
        <>
          <Field label="Categoría" htmlFor="promotion-category">
            <select
              id="promotion-category"
              value={pickedCategoryId}
              onChange={(event) => {
                setPickedCategoryId(event.target.value);
                setPickedTreatmentId("");
              }}
              className={INPUT_CLASS}
            >
              <option value="">Elige una categoría</option>
              {choices?.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Aplica a" htmlFor="promotion-treatment">
            <select
              id="promotion-treatment"
              value={pickedTreatmentId}
              disabled={pickedCategoryId === ""}
              onChange={(event) => setPickedTreatmentId(event.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">
                {pickedCategory
                  ? `Toda ${pickedCategory.name}`
                  : "Primero elige la categoría"}
              </option>
              {categoryTreatments.map((treatment) => (
                <option key={treatment.id} value={treatment.id}>
                  {treatment.name}
                </option>
              ))}
            </select>
          </Field>
        </>
      )}
      {!picksTarget && target?.treatment && (
        <Field label="Aplica a">
          <ChoicePills<Scope>
            ariaLabel="Alcance de la promoción"
            value={scope}
            onChange={setScope}
            options={[
              { value: "TREATMENT", label: target.treatment.name },
              { value: "CATEGORY", label: `Toda ${target.category.name}` },
            ]}
          />
        </Field>
      )}
    </>
  );
  const namingFields = (
    <>
      <Field label="Nombre" htmlFor="promotion-name">
        <input
          id="promotion-name"
          value={name}
          maxLength={80}
          placeholder="Ej. Mes del cabello"
          onChange={(event) => setName(event.target.value)}
          className={INPUT_CLASS}
        />
      </Field>
      <Field label="Descuento (%)" htmlFor="promotion-discount">
        <input
          id="promotion-discount"
          inputMode="decimal"
          value={discount}
          placeholder="15"
          onChange={(event) => setDiscount(event.target.value)}
          className={`${INPUT_CLASS} tabular-nums`}
        />
      </Field>
    </>
  );
  const dateFields = (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Desde" htmlFor="promotion-from">
          <input
            id="promotion-from"
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Hasta" htmlFor="promotion-to">
          <input
            id="promotion-to"
            type="date"
            value={to}
            min={from}
            onChange={(event) => setTo(event.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
      </div>
      {from !== "" && to !== "" && !isValidRange && (
        <p role="alert" className="font-sans text-xs text-red-700">
          La fecha final debe ser igual o posterior a la inicial.
        </p>
      )}
    </>
  );

  // Creating goes step by step; changing one value is a single form.
  if (picksTarget && !promotion) {
    const targetText = forProducts
      ? (pickedProduct?.name ??
        `Todos los productos de ${pickedProductCategory?.name ?? ""}`)
      : (pickedTreatment?.name ?? `Toda ${pickedCategory?.name ?? ""}`);
    return (
      <StepDialog
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        submitLabel={submitLabel}
        submittingLabel="Guardando…"
        onSubmit={save}
        steps={[
          {
            title: "¿A qué le haces descuento?",
            missing: hasTarget ? null : "Elige una categoría.",
            content: targetFields,
          },
          {
            title: "Nombre y descuento",
            missing:
              name.trim().length < 2
                ? "Escribe un nombre."
                : isValidDiscount
                  ? null
                  : "Escribe un descuento entre 1 y 100.",
            content: namingFields,
          },
          {
            title: "¿Cuándo vale?",
            missing: isValidRange
              ? null
              : "Elige desde y hasta; la final no puede ser anterior.",
            content: dateFields,
          },
          {
            title: "Revisa antes de guardar",
            missing: canSubmit ? null : "Faltan datos en un paso anterior.",
            content: (
              <StepSummary
                rows={[
                  { label: "Se aplica a", value: targetText },
                  { label: "Nombre", value: name.trim() },
                  { label: "Descuento", value: `${discount}%` },
                  {
                    label: "Fechas",
                    value: isValidRange
                      ? formatPromotionWindow(
                          startOfBogotaDay(from),
                          endOfBogotaDay(to),
                        )
                      : "",
                  },
                ]}
              />
            ),
          },
        ]}
      />
    );
  }

  return (
    <ActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description="El descuento se aplica al precio publicado mientras la promoción esté vigente."
      submitLabel={submitLabel}
      submittingLabel="Guardando…"
      canSubmit={canSubmit}
      onSubmit={save}
    >
      {targetFields}
      {namingFields}
      {dateFields}
    </ActionDialog>
  );
}
