"use client";

import { useState } from "react";
import Link from "@/src/features/admin/components/admin-link";
import { ArrowLeft } from "lucide-react";

import { BusinessPageHeader } from "@/src/features/admin/components/business-page-header";
import { StepSummary } from "@/src/features/admin/components/step-dialog";

import {
  Field,
  INPUT_CLASS,
} from "@/src/features/admin/components/reservation-actions/form-controls";
import type {
  AudienceFilter,
  AudiencePreview,
  BroadcastTemplate,
  CampaignEstimate,
  PaceProfile,
} from "@/src/features/admin/types/campaigns.types";
import type { PromoEvent } from "@/src/features/admin/types/promo-events.types";
import type { Promotion } from "@/src/features/admin/types/promotions.types";

import { AudienceBuilder } from "../components/audience-builder";
import { NumberStatus } from "../components/number-status";
import {
  PACE_OPTIONS,
  dateTimeLocalToIso,
  formatDateTime,
  formatDuration,
} from "../lib/campaign-format";

export interface CampaignComposerViewProps {
  name: string;
  templates: readonly BroadcastTemplate[];
  templateCode: string;
  promotions: readonly Promotion[];
  promotionId: string;
  events: readonly PromoEvent[];
  eventId: string;
  filter: AudienceFilter;
  pace: PaceProfile;
  startMode: "now" | "later";
  startLocal: string;
  preview: AudiencePreview | undefined;
  isPreviewLoading: boolean;
  isPreviewError: boolean;
  estimate: CampaignEstimate | undefined;
  estimateError: string | null;
  canLaunch: boolean;
  onNameChange: (value: string) => void;
  onTemplateChange: (code: string) => void;
  onPromotionChange: (id: string) => void;
  onEventChange: (id: string) => void;
  onFilterChange: (filter: AudienceFilter) => void;
  onPaceChange: (pace: PaceProfile) => void;
  onStartModeChange: (mode: "now" | "later") => void;
  onStartLocalChange: (value: string) => void;
  onLaunch: () => void;
}

function Section({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-[2rem] bg-[#F7F1E3] p-5 sm:p-6">
      <h2 className="flex items-center gap-3 font-heading text-2xl text-secondary">
        <span className="grid size-8 place-items-center rounded-full bg-secondary font-sans text-sm text-primary">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

const STEPS = ["Mensaje", "A quiénes", "Cuándo", "Revisar"] as const;

const PRIMARY =
  "min-h-12 flex-1 cursor-pointer rounded-full bg-secondary px-8 font-sans text-base font-bold text-primary transition-colors hover:bg-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary disabled:cursor-not-allowed disabled:opacity-40";

export function CampaignComposerView(props: CampaignComposerViewProps) {
  const template = props.templates.find(
    (item) => item.code === props.templateCode,
  );
  const [step, setStep] = useState(1);
  const goTo = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };
  const messageMissing =
    props.name.trim().length < 2
      ? "Escribe un nombre para la campaña."
      : !template
        ? "Elige el mensaje."
        : !template.configured
          ? "Ese mensaje aún no está disponible."
          : template.needsPromotion && !props.promotionId
            ? "Elige la promoción que anuncia."
            : template.needsEvent && !props.eventId
              ? "Elige el evento que anuncia."
              : null;
  const missing =
    step === 1
      ? messageMissing
      : step === 2 && props.preview?.total === 0
        ? "Ninguna clienta cumple esos filtros: cambia alguno."
        : step === 3 && props.startMode === "later" && !props.startLocal
          ? "Elige el día y la hora de inicio."
          : step === 4 && !props.canLaunch
            ? props.estimateError
              ? "No se pudo calcular el envío: vuelve atrás y revisa los datos."
              : props.estimate && props.estimate.schedule.count === 0
                ? "Ninguna clienta la recibiría: vuelve atrás y cambia a quiénes."
                : "Calculando el envío…"
            : null;

  return (
    <main className="min-h-full bg-primary">
      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-5 p-5 sm:p-6 lg:p-8">
        <BusinessPageHeader
          title="Nueva campaña"
          description="Cuatro pasos. Antes de lanzar verás cuántas clientas la recibirán."
          topic="campaigns"
          back={{ href: "/admin/campaigns", label: "Campañas" }}
        />

        <p className="font-sans text-base font-bold text-secondary">
          Paso {step} de {STEPS.length}: {STEPS[step - 1]}
        </p>
        <div aria-hidden="true" className="flex gap-1">
          {STEPS.map((label, index) => (
            <span
              key={label}
              className={`h-1.5 flex-1 rounded-full ${index < step ? "bg-secondary" : "bg-secondary/15"}`}
            />
          ))}
        </div>

        {step === 4 && <NumberStatus />}

        {step === 1 && (
          <Section step={1} title="Mensaje">
            <Field label="Nombre de la campaña" htmlFor="campaign-name">
              <input
                id="campaign-name"
                value={props.name}
                maxLength={80}
                placeholder="Ej. Promoción de noviembre"
                onChange={(event) => props.onNameChange(event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>

            <div
              role="radiogroup"
              aria-label="Mensaje"
              className="grid gap-3 md:grid-cols-3"
            >
              {props.templates.map((item) => {
                const selected = item.code === props.templateCode;
                return (
                  <button
                    key={item.code}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => props.onTemplateChange(item.code)}
                    className={`flex cursor-pointer flex-col gap-2 rounded-[1.25rem] border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                      selected
                        ? "border-secondary bg-white shadow-[0_12px_30px_-22px_rgba(6,33,18,0.6)]"
                        : "border-tertiary/30 bg-white/60 hover:bg-white"
                    }`}
                  >
                    <span className="font-sans text-sm font-semibold text-secondary">
                      {item.description}
                    </span>
                    {!item.configured && (
                      <span className="w-fit rounded-full bg-amber-100 px-2.5 py-0.5 font-sans text-[11px] text-amber-900">
                        Falta crearla en eventos o promociones
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {template && (
              <pre className="whitespace-pre-wrap rounded-2xl bg-white p-4 font-sans text-sm leading-relaxed text-secondary/85">
                {template.body}
              </pre>
            )}

            {template?.needsPromotion && (
              <Field label="Promoción que anuncia" htmlFor="campaign-promotion">
                <select
                  id="campaign-promotion"
                  value={props.promotionId}
                  onChange={(event) =>
                    props.onPromotionChange(event.target.value)
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">
                    Elige una promoción vigente o programada
                  </option>
                  {props.promotions.map((promotion) => (
                    <option key={promotion.id} value={promotion.id}>
                      {promotion.name} · {Number(promotion.discountPercentage)}%
                    </option>
                  ))}
                </select>
                {props.promotions.length === 0 && (
                  <p className="mt-1 font-sans text-xs text-secondary/70">
                    Aún no hay promociones activas.{" "}
                    <Link href="/admin/promotions" className="underline">
                      Crea una
                    </Link>
                    .
                  </p>
                )}
              </Field>
            )}
            {template?.needsEvent && (
              <Field label="Evento que anuncia" htmlFor="campaign-event">
                <select
                  id="campaign-event"
                  value={props.eventId}
                  onChange={(event) => props.onEventChange(event.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="">Elige un evento vigente o programado</option>
                  {props.events.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {props.events.length === 0 && (
                  <p className="mt-1 font-sans text-xs text-secondary/70">
                    Aún no hay eventos activos.{" "}
                    <Link href="/admin/events" className="underline">
                      Crea uno
                    </Link>
                    .
                  </p>
                )}
              </Field>
            )}
          </Section>
        )}

        {step === 2 && (
          <Section step={2} title="A quiénes">
            <AudienceBuilder
              value={props.filter}
              onChange={props.onFilterChange}
              preview={props.preview}
              isLoading={props.isPreviewLoading}
              isError={props.isPreviewError}
              marketing
            />
          </Section>
        )}

        {step === 3 && (
          <Section step={3} title="Cuándo">
            <div
              role="radiogroup"
              aria-label="Ritmo de envío"
              className="grid gap-3 md:grid-cols-3"
            >
              {PACE_OPTIONS.map((option) => {
                const selected = option.value === props.pace;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => props.onPaceChange(option.value)}
                    className={`flex cursor-pointer flex-col gap-1.5 rounded-[1.25rem] border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                      selected
                        ? "border-secondary bg-white shadow-[0_12px_30px_-22px_rgba(6,33,18,0.6)]"
                        : "border-tertiary/30 bg-white/60 hover:bg-white"
                    }`}
                  >
                    <span className="font-sans text-sm font-semibold text-secondary">
                      {option.label}
                    </span>
                    <span className="font-sans text-xs text-secondary/75">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-end gap-4">
              <div
                role="radiogroup"
                aria-label="Cuándo empezar"
                className="flex gap-2"
              >
                {(["now", "later"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={props.startMode === mode}
                    onClick={() => props.onStartModeChange(mode)}
                    className={`min-h-11 cursor-pointer rounded-full border px-4 font-sans text-sm transition-colors ${
                      props.startMode === mode
                        ? "border-secondary bg-secondary text-primary"
                        : "border-tertiary/40 bg-white text-secondary hover:bg-quaternary/25"
                    }`}
                  >
                    {mode === "now" ? "Empezar ahora" : "Programar inicio"}
                  </button>
                ))}
              </div>
              {props.startMode === "later" && (
                <Field label="Empieza el" htmlFor="campaign-start">
                  <input
                    id="campaign-start"
                    type="datetime-local"
                    value={props.startLocal}
                    onChange={(event) =>
                      props.onStartLocalChange(event.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </Field>
              )}
            </div>
          </Section>
        )}

        {step === 4 && (
          <Section step={4} title="Revisa y lanza">
            <StepSummary
              rows={[
                { label: "Nombre", value: props.name.trim() },
                { label: "Mensaje", value: template?.description ?? "" },
                {
                  label: "Clientas que la reciben",
                  value: props.estimateError
                    ? "Sin calcular"
                    : String(props.estimate?.schedule.count ?? "Calculando…"),
                },
                {
                  label: "Cuándo empieza",
                  value:
                    props.startMode === "now"
                      ? "Ahora"
                      : formatDateTime(
                          dateTimeLocalToIso(props.startLocal) ?? null,
                        ),
                },
              ]}
            />
            <div
              aria-live="polite"
              className="rounded-[1.5rem] border border-tertiary/30 bg-[#FCF6EB] p-4 font-sans text-sm text-secondary"
            >
              {props.estimateError ? (
                <p role="alert" className="text-red-800">
                  {props.estimateError}
                </p>
              ) : props.estimate && props.estimate.schedule.count > 0 ? (
                <p>
                  Se enviarán <strong>{props.estimate.schedule.count}</strong>{" "}
                  mensajes, del{" "}
                  <strong>
                    {formatDateTime(props.estimate.schedule.firstAt)}
                  </strong>{" "}
                  al{" "}
                  <strong>
                    {formatDateTime(props.estimate.schedule.lastAt)}
                  </strong>{" "}
                  ({formatDuration(props.estimate.schedule.days)}), solo entre{" "}
                  {props.estimate.settings.sendWindows
                    .map(
                      (window) =>
                        `${Math.floor(window.startMinute / 60)}:${String(window.startMinute % 60).padStart(2, "0")}–${Math.floor(window.endMinute / 60)}:${String(window.endMinute % 60).padStart(2, "0")}`,
                    )
                    .join(" y ")}{" "}
                  y con un máximo de {props.estimate.settings.maxPerDay} por
                  día.
                </p>
              ) : (
                <p className="text-secondary/70">
                  Elige el mensaje y la audiencia para ver cuánto tardará.
                </p>
              )}
            </div>
          </Section>
        )}

        {missing && (
          <p className="font-sans text-sm text-secondary/80">{missing}</p>
        )}
        <div className="flex gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-secondary/20 bg-white px-5 font-sans text-base text-secondary hover:bg-quaternary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Atrás
            </button>
          )}
          {step < STEPS.length ? (
            <button
              key="next"
              type="button"
              data-tour="step-next"
              disabled={Boolean(missing)}
              onClick={() => goTo(step + 1)}
              className={PRIMARY}
            >
              Continuar
            </button>
          ) : (
            <button
              key="launch"
              type="button"
              data-tour="launch"
              disabled={!props.canLaunch}
              onClick={props.onLaunch}
              className={PRIMARY}
            >
              Revisar y lanzar
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
