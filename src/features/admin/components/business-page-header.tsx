import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

import Link from "@/src/features/admin/components/admin-link";
import { BUSINESS_HREF } from "@/src/features/admin/navigation/admin-navigation";
import { HelpButton } from "@/src/features/admin/tutorials/help-button";
import type { TutorialTopic } from "@/src/features/admin/tutorials/topics";

export const HEADER_PRIMARY =
  "inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-tertiary px-6 font-sans text-base font-bold text-secondary transition-colors hover:bg-quaternary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quaternary sm:w-auto";

export const HEADER_SECONDARY =
  "inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-primary/30 px-5 font-sans text-base text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quaternary sm:w-auto";

/** Same top for every screen under Mi negocio: back, help at the top right. */
export function BusinessPageHeader({
  title,
  description,
  topic,
  back = { href: BUSINESS_HREF, label: "Mi negocio" },
  children,
}: {
  title: string;
  description: string;
  topic: TutorialTopic;
  back?: { href: string; label: string } | null;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 rounded-[2rem] bg-secondary p-5 text-primary sm:p-7">
      <div className={`flex items-center gap-3 ${back ? "justify-between" : "justify-end"}`}>
        {back && (
          <Link
            href={back.href}
            className="inline-flex min-h-11 items-center gap-2 rounded-full pr-3 font-sans text-sm text-primary/80 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quaternary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <HelpButton topic={topic} />
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-heading text-4xl leading-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-2 max-w-xl font-sans text-base text-primary/80">
            {description}
          </p>
        </div>
        {children && (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {children}
          </div>
        )}
      </div>
    </header>
  );
}
