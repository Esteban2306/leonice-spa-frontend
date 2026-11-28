"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { SidebarInset, SidebarProvider } from "@/src/components/ui/sidebar";
import { SkipLink } from "@/src/components/ui/skip-link";
import { Toaster } from "@/src/components/ui/toast";

import { BookingModal } from "@/src/features/admin/calendar/page/booking-modal";
import AdminSidebar from "@/src/features/admin/components/admin-app-sidebar";
import { AdminMobileDock } from "@/src/features/admin/components/admin-mobile-dock";
import { DailyReportGate } from "@/src/features/admin/daily-report/daily-report-gate";
import { AdminSignalsWatcher } from "@/src/features/admin/feedback/admin-signals-watcher";
import { useHydrated } from "@/src/features/admin/whatsapp/lib/use-hydrated";
import { useSession } from "@/src/features/auth/hooks/use-auth";
import { BrandLoader } from "@/src/components/brand/brand-loader";

export default function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const pathname = usePathname();

  const session = useSession();
  const hydrated = useHydrated();

  const devAuthBypass =
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_DEV_AUTH_BYPASS === "true";

  useEffect(() => {
    if (devAuthBypass) return;

    if (session.isError) {
      router.replace(`/admin/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [devAuthBypass, pathname, router, session.isError]);

  // El panel se dibuja solo en el navegador. Si el servidor lo pintara, las partes
  // que hidratan tarde ya encontrarían datos en caché y no coincidirían con su HTML.
  if (!hydrated || (!devAuthBypass && session.isPending)) {
    return (
      <main>
        <BrandLoader variant="screen" label="Verificando sesión…" />
      </main>
    );
  }

  if (!devAuthBypass && (session.isError || !session.data)) {
    return null;
  }

  return (
    <Toaster limit={4}>
      <AdminSignalsWatcher />
      <DailyReportGate />

      <SidebarProvider defaultOpen>
        <div className="hidden desk:contents">
          <AdminSidebar />
        </div>

        <SkipLink />
        <SidebarInset
          id="contenido"
          tabIndex={-1}
          className="min-w-0 outline-none has-[>main.bg-primary]:bg-primary pb-(--admin-dock-space) desk:pb-0 max-desk:has-[>main.bg-primary]:bg-primary"
        >
          {children}
        </SidebarInset>

        <AdminMobileDock />
        <Suspense>
          <BookingModal />
        </Suspense>
      </SidebarProvider>
    </Toaster>
  );
}
