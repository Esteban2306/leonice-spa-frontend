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

  // El agendado paso a paso ocupa toda la pantalla.
  if (pathname === "/admin/calendar/new") return null;

  return (
    <nav
      aria-label="Navegación del panel"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-tertiary/30 bg-secondary pb-[env(safe-area-inset-bottom)] desk:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-5 gap-1 p-2 max-[359px]:gap-0 max-[359px]:px-0.5">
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
                className={`relative flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-center font-sans text-[13px] leading-tight max-[359px]:px-0 max-[359px]:text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quaternary ${
                  active
                    ? "bg-tertiary font-bold text-secondary"
                    : "text-primary hover:bg-white/10"
                }`}
              >
                <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
                {item.name}
                {pending > 0 && (
                  <span className="absolute right-1 top-0.5 grid min-w-5 place-items-center rounded-full bg-red-700 px-1.5 text-xs font-bold text-white tabular-nums">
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
