"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";

import { TutorialDialog } from "./tutorial-dialog";
import type { TutorialTopic } from "./topics";

export function HelpButton({ topic }: { topic: TutorialTopic }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-quaternary/60 bg-primary/10 px-4 font-sans text-sm font-bold text-quaternary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quaternary"
      >
        <CircleHelp className="size-5" aria-hidden="true" />
        Ayuda
      </button>
      {open && <TutorialDialog topic={topic} onClose={() => setOpen(false)} />}
    </>
  );
}
