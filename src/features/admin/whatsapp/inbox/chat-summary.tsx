"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Lives in the flow of the thread and starts closed: it never covers the
 * messages, and when open it scrolls inside a bounded height
 * and gives room back to the messages on short screens.
 */
export function ChatSummary({
  summary,
  pauseReason,
}: {
  summary: string | null;
  pauseReason: string | null;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  if (!summary && !pauseReason) return null;
  return (
    <div className="flex min-h-11 shrink flex-col border-b border-tertiary/25 bg-primary">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 w-full shrink-0 cursor-pointer items-center justify-between gap-3 px-4 text-left font-sans text-sm font-bold text-secondary hover:bg-quaternary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tertiary"
      >
        {open ? "Ocultar resumen del chat" : "Ver resumen del chat"}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-5 transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="max-h-40 min-h-0 overflow-y-auto overscroll-contain px-4 pb-3 font-sans text-sm leading-relaxed text-secondary"
      >
        {summary && <p className="whitespace-pre-wrap">{summary}</p>}
        {pauseReason && (
          <p className="mt-2 text-secondary/75">
            Motivo de la pausa: {pauseReason}
          </p>
        )}
      </div>
    </div>
  );
}
