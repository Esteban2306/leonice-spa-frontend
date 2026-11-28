"use client";

import type { ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft, ChevronRight, Settings } from "lucide-react";

import { cn } from "@/lib/utils";
import Link from "@/src/features/admin/components/admin-link";
import { useConduitOverview } from "@/src/features/admin/hooks/use-conduit";

import { channelStatus } from "../lib/channel-status";
import { useHydrated } from "../lib/use-hydrated";
import { SECONDARY_BUTTON } from "./section-card";
import { SystemPauseBanner } from "./system-pause-control";
import { settingsPage, SETTINGS_HREF } from "../lib/whatsapp-pages";

const NOTICE = {
  green: "border-transparent text-secondary",
  amber: "border-amber-300 bg-amber-50 text-amber-900",
  red: "border-red-300 bg-red-50 text-red-800",
} as const;

const DOT = {
  green: "bg-green-600",
  amber: "bg-amber-500",
  red: "bg-red-600",
} as const;

/** What a person needs to know before answering, with where to fix it. */
function ChannelNotice() {
  const overview = useConduitOverview();
  const hydrated = useHydrated();
  if (!hydrated || overview.isLoading) {
    return <div aria-hidden="true" className="min-h-11" />;
  }
  const status = channelStatus(overview.data, overview.isError);
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn("size-2.5 shrink-0 rounded-full", DOT[status.tone])}
      />
      <span className="min-w-0 flex-1">{status.text}</span>
    </>
  );
  const className = cn(
    "flex min-h-11 items-center gap-2.5 rounded-2xl border px-3 py-2 font-sans text-sm",
    NOTICE[status.tone],
  );
  return status.href ? (
    <Link
      href={status.href}
      className={cn(
        className,
        "font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary",
      )}
    >
      {content}
      <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
    </Link>
  ) : (
    <p className={className}>{content}</p>
  );
}

export function WhatsappShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const chatOpen = Boolean(useSearchParams().get("chat"));
  const page = settingsPage(pathname);

  if (!page) {
    return (
      <main className="min-h-full bg-primary desk:h-dvh desk:overflow-hidden">
        <div className="mx-auto flex h-full w-full max-w-[1600px] flex-col gap-3 p-3 sm:p-6 desk:gap-4">
          <header
            className={cn(
              "flex items-center justify-between gap-3",
              chatOpen && "max-desk:hidden",
            )}
          >
            <h1 className="font-heading text-4xl leading-tight text-secondary">
              Mensajes
            </h1>
            <Link href={SETTINGS_HREF} className={`${SECONDARY_BUTTON} px-4`}>
              <Settings
                className="size-4"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              Ajustes
            </Link>
          </header>
          <div className={cn(chatOpen && "max-desk:hidden")}>
            <ChannelNotice />
          </div>
          {children}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-primary">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col items-start gap-3">
          <Link href={page.back.href} className={`${SECONDARY_BUTTON} px-4`}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {page.back.label}
          </Link>
          <div>
            <h1 className="font-heading text-3xl leading-tight text-secondary sm:text-4xl">
              {page.title}
            </h1>
            <p className="mt-1 max-w-prose font-sans text-base text-secondary/80">
              {page.description}
            </p>
          </div>
        </header>
        {pathname !== SETTINGS_HREF && <SystemPauseBanner />}
        {children}
      </div>
    </main>
  );
}
