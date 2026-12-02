"use client";

import { usePathname } from "next/navigation";

import Link from "@/src/features/admin/components/admin-link";
import {
  ADMIN_NAVIGATION,
  WHATSAPP_HREF,
  isActiveAdminRoute,
} from "@/src/features/admin/navigation/admin-navigation";
import { useInboxCounts } from "@/src/features/admin/whatsapp/lib/use-inbox-counts";

export function AdminMobileDock() {
  const pathname = usePathname();
  const inbox = useInboxCounts();

  return (
    <nav
      aria-label="Navegación del panel"
      // Only the bubble takes taps: the margins let the page through.
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-[359px]:px-1.5 desk:hidden"
    >
      {/* Almost solid where the browser cannot blur what is behind. */}
      <ul className="pointer-events-auto mx-auto grid max-w-lg grid-cols-6 rounded-full border border-white/70 bg-[#FDF8F1]/95 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_32px_-12px_rgba(6,33,18,0.45),0_0_0_1px_rgba(6,33,18,0.08)] supports-[backdrop-filter]:bg-[#FDF8F1]/70 supports-[backdrop-filter]:backdrop-blur-xl supports-[backdrop-filter]:backdrop-saturate-150 max-[359px]:p-1">
        {ADMIN_NAVIGATION.map((item) => {
          const Icon = item.icon;
          const active = isActiveAdminRoute(pathname, item.href);
          const pending = item.href === WHATSAPP_HREF ? inbox.pending : 0;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={
                  pathname === item.href ? "page" : active ? "true" : undefined
                }
                className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-full text-center font-sans text-xs leading-tight whitespace-nowrap transition-colors max-[399px]:text-[11px] max-[359px]:text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary motion-reduce:transition-none ${
                  active
                    ? "bg-secondary font-bold text-primary"
                    : "text-secondary hover:bg-secondary/8"
                }`}
              >
                <Icon
                  className="size-5.5"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                {item.name}
                {pending > 0 && (
                  <span className="absolute top-0 right-1 grid min-w-5 place-items-center rounded-full bg-red-700 px-1.5 text-xs font-bold text-white tabular-nums">
                    {pending > 99 ? "99+" : pending}
                    <span className="sr-only"> conversaciones pendientes</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
