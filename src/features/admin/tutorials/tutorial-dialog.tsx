"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/src/components/ui/dialog";

import shots from "./shots.json";
import { TUTORIALS, type TutorialTopic } from "./topics";

export interface Shot {
  width: number;
  height: number;
  /** Highlighted control, in fractions of the screenshot. */
  box: { x: number; y: number; width: number; height: number };
}

function Screenshot({
  id,
  step,
  alt,
}: {
  id: string;
  step: number;
  alt: string;
}) {
  const shot = (shots as Record<string, Shot>)[id];
  if (!shot) return null;
  const { box } = shot;
  const above = box.y > 0.16;
  const centre = Math.min(Math.max(box.x + box.width / 2, 0.08), 0.92);
  const percent = (value: number) => `${(value * 100).toFixed(2)}%`;
  return (
    <div
      className="relative mx-auto h-[min(46dvh,27rem)] max-w-full overflow-hidden rounded-2xl border border-secondary/20 bg-white"
      style={{ aspectRatio: `${shot.width} / ${shot.height}` }}
    >
      <Image
        src={`/tutorials/${id}.jpg`}
        alt={alt}
        fill
        unoptimized
        className="object-contain"
      />
      <span
        aria-hidden="true"
        className="absolute rounded-xl border-[3px] border-red-600 shadow-[0_0_0_2px_#fff]"
        style={{
          left: percent(box.x),
          top: percent(box.y),
          width: percent(box.width),
          height: percent(box.height),
        }}
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute flex -translate-x-1/2 flex-col items-center",
          above ? "-translate-y-full pb-1" : "pt-1",
        )}
        style={{
          left: percent(centre),
          top: percent(above ? box.y : box.y + box.height),
        }}
      >
        {!above && <ArrowUp className="size-7 text-red-600" strokeWidth={3} />}
        <span className="grid size-8 place-items-center rounded-full border-2 border-white bg-red-600 font-sans text-sm font-bold text-white">
          {step}
        </span>
        {above && <ArrowDown className="size-7 text-red-600" strokeWidth={3} />}
      </span>
    </div>
  );
}

export function TutorialDialog({
  topic,
  onClose,
}: {
  topic: TutorialTopic;
  onClose: () => void;
}) {
  const tutorial = TUTORIALS[topic];
  const [index, setIndex] = useState(0);
  const step = tutorial.steps[index];
  const last = index === tutorial.steps.length - 1;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[94dvh] w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden rounded-[2rem] bg-primary p-0 text-secondary sm:max-w-lg"
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-2">
          <div>
            <DialogTitle className="font-heading text-2xl text-secondary">
              {tutorial.title}
            </DialogTitle>
            <DialogDescription className="font-sans text-sm text-secondary/75">
              Paso {index + 1} de {tutorial.steps.length}
            </DialogDescription>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar la ayuda"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-secondary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div
          aria-live="polite"
          className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 pb-4"
        >
          <div>
            <h3 className="font-sans text-lg font-bold">{step.title}</h3>
            <p className="font-sans text-base text-secondary/85">{step.text}</p>
          </div>
          <Screenshot
            key={step.shot}
            id={step.shot}
            step={index + 1}
            alt={`Pantalla de ejemplo: ${step.title}`}
          />
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-tertiary/30 p-3">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-4 font-sans text-base hover:bg-secondary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary disabled:invisible"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Anterior
          </button>
          <button
            type="button"
            onClick={() => (last ? onClose() : setIndex(index + 1))}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-secondary px-6 font-sans text-base font-bold text-primary hover:bg-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
          >
            {last ? "Entendido" : "Siguiente"}
            {!last && <ArrowRight className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
