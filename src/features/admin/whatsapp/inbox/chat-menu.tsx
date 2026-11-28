"use client";

import { useState, type ReactNode } from "react";
import {
  Bell,
  BellOff,
  CheckCheck,
  EllipsisVertical,
  UserRound,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import Link from "@/src/features/admin/components/admin-link";

const ITEM =
  "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left font-sans text-base text-secondary hover:bg-quaternary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary disabled:cursor-not-allowed disabled:opacity-50";

function Item({
  icon,
  children,
  disabled,
  onClick,
}: {
  icon: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={ITEM}
    >
      {icon}
      {children}
    </button>
  );
}

export function ChatMenu({
  clientHref,
  muted,
  closed,
  muteBusy,
  onMute,
  onUnmute,
  onClose,
}: {
  clientHref: string | null;
  muted: boolean;
  closed: boolean;
  muteBusy: boolean;
  onMute: () => void;
  onUnmute: () => void;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(false);
  const choose = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label="Más opciones de este chat"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-primary/25 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quaternary"
          >
            <EllipsisVertical className="size-5" aria-hidden="true" />
          </button>
        }
      />
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-72 gap-1 rounded-2xl border border-tertiary/30 bg-primary p-2 shadow-[0_20px_50px_-20px_rgba(6,33,18,0.28)]"
      >
        {clientHref && (
          <Link href={clientHref} className={ITEM}>
            <UserRound className="size-5" aria-hidden="true" />
            Ver ficha de la clienta
          </Link>
        )}
        {!closed && (
          <Item
            icon={<CheckCheck className="size-5" aria-hidden="true" />}
            onClick={choose(onClose)}
          >
            Marcar como terminada
          </Item>
        )}
        <Item
          icon={
            muted ? (
              <Bell className="size-5" aria-hidden="true" />
            ) : (
              <BellOff className="size-5" aria-hidden="true" />
            )
          }
          disabled={muteBusy}
          onClick={choose(muted ? onUnmute : onMute)}
        >
          {muted ? "Volver a responderle" : "No responderle nunca"}
        </Item>
      </PopoverContent>
    </Popover>
  );
}
