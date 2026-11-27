import { ChevronRight } from "lucide-react";

import Link from "@/src/features/admin/components/admin-link";
import { BUSINESS_SECTIONS } from "@/src/features/admin/navigation/admin-navigation";

export function BusinessHub() {
  return (
    <main className="flex min-h-full flex-col justify-center bg-primary max-desk:min-h-[calc(100dvh-var(--admin-dock-space))] desk:min-h-dvh">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-5 sm:p-6 lg:p-8">
        <h1 className="text-center font-heading text-4xl text-secondary">
          Mi negocio
        </h1>

        <ul className="grid gap-3 sm:grid-cols-2">
          {BUSINESS_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <li key={section.href}>
                <Link
                  href={section.href}
                  className="flex min-h-20 items-center gap-4 rounded-2xl border border-secondary/20 bg-[#FBF8F0] p-4 text-secondary transition-colors hover:bg-quaternary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                >
                  <Icon
                    className="size-7 shrink-0"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-sans text-lg font-bold">
                      {section.name}
                    </span>
                    <span className="block font-sans text-sm text-secondary/80">
                      {section.description}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-5 shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
