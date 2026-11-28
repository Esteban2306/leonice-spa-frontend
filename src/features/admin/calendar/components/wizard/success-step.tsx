import { useEffect, useRef } from "react";
import { CircleCheck } from "lucide-react";

import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "./wizard-parts";

interface SuccessStepProps {
  summary: string;
  clientName: string;
  onSeeAgenda: () => void;
  onBookAgain: () => void;
  onAnother: () => void;
}

export function SuccessStep({
  summary,
  clientName,
  onSeeAgenda,
  onBookAgain,
  onAnother,
}: SuccessStepProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-5 overflow-y-auto px-5 py-10 text-center">
      <CircleCheck className="size-16 text-secondary" aria-hidden="true" />
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-balance font-heading text-3xl text-secondary outline-none"
      >
        La cita quedó creada
      </h2>
      <p className="font-sans text-base text-secondary">{summary}</p>
      <p className="font-sans text-base text-secondary/80">
        Está esperando el depósito del cliente.
      </p>
      <div className="flex w-full flex-col gap-2">
        <button type="button" onClick={onSeeAgenda} className={PRIMARY_BUTTON}>
          Ver en la agenda
        </button>
        <button
          type="button"
          onClick={onBookAgain}
          className={SECONDARY_BUTTON}
        >
          Otra cita para {clientName.trim().split(/\s+/)[0]}
        </button>
        <button type="button" onClick={onAnother} className={SECONDARY_BUTTON}>
          Agendar para otra persona
        </button>
      </div>
    </div>
  );
}
