"use client";

import { useState } from "react";
import { UserRound } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";

import { PRIMARY_BUTTON } from "../components/section-card";
import {
  PAUSE_OPTIONS,
  minutesUntilTomorrowMorning,
} from "../lib/whatsapp-format";

export function PauseMenu({
  nowMs,
  onPause,
}: {
  nowMs: number;
  onPause: (minutes: number, reason: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button type="button" className={`${PRIMARY_BUTTON} shrink-0 px-4`}>
            <UserRound
              className="size-4"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            Atender yo
          </button>
        }
      />
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-64 gap-1 rounded-2xl border border-tertiary/30 bg-primary p-2 shadow-[0_20px_50px_-20px_rgba(6,33,18,0.28)]"
      >
        <p className="px-3 pt-1 pb-1 font-sans text-sm text-secondary/75">
          El asistente se calla en este chat durante:
        </p>
        {PAUSE_OPTIONS.map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={() => {
              setOpen(false);
              onPause(
                option.minutes || minutesUntilTomorrowMorning(nowMs),
                "Atiende el equipo del spa",
              );
            }}
            className="flex min-h-11 w-full cursor-pointer items-center rounded-xl px-3 text-left font-sans text-base text-secondary hover:bg-quaternary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
          >
            {option.label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
