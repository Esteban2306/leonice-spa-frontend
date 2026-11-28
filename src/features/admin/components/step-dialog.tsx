"use client";

import {
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ArrowLeft, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { useVisibleViewport } from "@/src/features/admin/whatsapp/lib/use-visible-viewport";

export interface DialogStep {
  title: string;
  /** What is still missing; the step can be left once this is null. */
  missing: string | null;
  content: ReactNode;
}

/** One question group per screen, with the summary as the last step. */
export function StepDialog({
  open,
  title,
  steps,
  submitLabel,
  submittingLabel,
  onSubmit,
  onOpenChange,
}: {
  open: boolean;
  title: string;
  steps: readonly DialogStep[];
  submitLabel: string;
  submittingLabel: string;
  onSubmit: () => Promise<boolean>;
  onOpenChange: (open: boolean) => void;
}) {
  const [index, setIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const viewport = useVisibleViewport();
  // Anything typed or picked, so closing asks before losing it.
  const touched = useRef(false);
  const stepChangedAt = useRef(0);
  const step = steps[Math.min(index, steps.length - 1)];
  const last = index >= steps.length - 1;

  const goTo = (next: number) => {
    stepChangedAt.current = Date.now();
    setIndex(next);
  };

  const reset = () => {
    touched.current = false;
    setIndex(0);
    onOpenChange(false);
  };

  const close = () => {
    if (isSubmitting) return;
    if (
      touched.current &&
      !window.confirm("¿Salir sin guardar lo que escribiste?")
    ) {
      return;
    }
    reset();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (step.missing || isSubmitting) return;
    // The second half of a double tap must not skip the screen just shown.
    if (Date.now() - stepChangedAt.current < 400) return;
    if (!last) {
      goTo(index + 1);
      return;
    }
    setIsSubmitting(true);
    const succeeded = await onSubmit();
    setIsSubmitting(false);
    if (succeeded) reset();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent
        showCloseButton={false}
        style={viewport}
        className="flex w-full max-w-full flex-col gap-0 overflow-hidden bg-primary p-0 text-secondary max-desk:inset-0 max-desk:h-auto max-desk:translate-x-0 max-desk:translate-y-0 max-desk:rounded-none sm:max-w-full desk:h-[min(42rem,90dvh)] desk:max-w-lg desk:rounded-[2rem]"
      >
        <form
          noValidate
          onSubmit={(event) => void submit(event)}
          onChange={() => {
            touched.current = true;
          }}
          onClick={(event: MouseEvent) => {
            // Choice pills are buttons: they fire no change event.
            if ((event.target as HTMLElement).closest('[role="radio"]')) {
              touched.current = true;
            }
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex shrink-0 flex-col gap-3 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 desk:pt-4">
            <div className="flex items-center justify-between gap-3">
              <DialogTitle className="font-heading text-2xl text-secondary">
                {title}
              </DialogTitle>
              <button
                type="button"
                onClick={close}
                aria-label="Cerrar"
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-secondary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <DialogDescription className="font-sans text-sm text-secondary/75">
              Paso {index + 1} de {steps.length}
            </DialogDescription>
            <div aria-hidden="true" className="flex gap-1">
              {steps.map((item, position) => (
                <span
                  key={item.title}
                  className={cn(
                    "h-1.5 flex-1 rounded-full",
                    position <= index ? "bg-secondary" : "bg-secondary/15",
                  )}
                />
              ))}
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pt-1 pb-4">
            <h3 className="font-sans text-xl font-bold" aria-live="polite">
              {step.title}
            </h3>
            {step.content}
          </div>

          <div className="flex shrink-0 flex-col gap-2 border-t border-tertiary/30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {step.missing && (
              <p className="px-1 font-sans text-sm text-secondary/80">
                {step.missing}
              </p>
            )}
            <div className="flex gap-2">
              {index > 0 && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => goTo(index - 1)}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-secondary/20 bg-white px-5 font-sans text-base hover:bg-quaternary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary disabled:opacity-50"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Atrás
                </button>
              )}
              <button
                // A key per mode: a press on «Continuar» never submits twice.
                key={last ? "submit" : "next"}
                type="submit"
                data-tour="step-next"
                disabled={Boolean(step.missing) || isSubmitting}
                className="min-h-12 flex-1 cursor-pointer rounded-full bg-secondary px-6 font-sans text-base font-bold text-primary hover:bg-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!last
                  ? "Continuar"
                  : isSubmitting
                    ? submittingLabel
                    : submitLabel}
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function StepSummary({
  rows,
}: {
  rows: ReadonlyArray<{ label: string; value: string }>;
}) {
  return (
    <dl className="divide-y divide-tertiary/25 rounded-[1.5rem] border border-tertiary/30 bg-[#FCF6EB] px-4">
      {rows.map((row) => (
        <div key={row.label} className="py-3">
          <dt className="font-sans text-sm text-secondary/70">{row.label}</dt>
          <dd className="font-sans text-base font-bold break-words whitespace-pre-wrap">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
