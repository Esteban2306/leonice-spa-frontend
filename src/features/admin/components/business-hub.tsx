"use client";

import { useRouter } from "next/navigation";
import { ChevronRight, LogOut } from "lucide-react";

import Link from "@/src/features/admin/components/admin-link";
import { BUSINESS_SECTIONS } from "@/src/features/admin/navigation/admin-navigation";
import { useLogout } from "@/src/features/auth/hooks/use-auth";

export function BusinessHub() {
  const router = useRouter();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSettled: () => router.replace("/admin/login"),
    });
  };

  return (
    <main className="min-h-full bg-primary">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-5 sm:p-6 lg:p-8">
        <h1 className="font-heading text-4xl text-secondary">Mi negocio</h1>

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

        <button
          type="button"
          disabled={logout.isPending}
          onClick={handleLogout}
          className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-red-300 bg-white font-sans text-base text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary disabled:opacity-60"
        >
          <LogOut className="size-5" aria-hidden="true" />
          {logout.isPending ? "Cerrando sesión…" : "Cerrar sesión"}
        </button>
      </div>
    </main>
  );
}
