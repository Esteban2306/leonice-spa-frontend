"use client";

import {
  ChartNoAxesColumn,
  Moon,
  Sunrise,
  Sun,
  Sunset,
} from "lucide-react";

import { BUSINESS_TIME_ZONE } from "@/src/lib/date/bogota";

import type {
  DashboardHeaderActions,
  DashboardHeaderData,
} from "@/src/features/admin/types/dashboard.types";

interface DashboardHeaderProps
  extends
    DashboardHeaderData,
    Pick<DashboardHeaderActions, "onOpenDailyReport"> {}

interface TimePresentation {
  greeting: string;
  Icon: typeof Sun;
}

function getTimePresentation(hour: number): TimePresentation {
  if (hour >= 5 && hour < 12) {
    return {
      greeting: "Buenos días",
      Icon: Sunrise,
    };
  }

  if (hour >= 12 && hour < 18) {
    return {
      greeting: "Buenas tardes",
      Icon: Sun,
    };
  }

  if (hour >= 18 && hour < 22) {
    return {
      greeting: "Buenas noches",
      Icon: Sunset,
    };
  }

  return {
    greeting: "Buenas noches",
    Icon: Moon,
  };
}

const BUSINESS_DATE_FORMATTER = new Intl.DateTimeFormat("es-CO", {
  timeZone: BUSINESS_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
});

const BUSINESS_HOUR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: BUSINESS_TIME_ZONE,
  hour: "numeric",
  hourCycle: "h23",
});

function formatDate(date: Date): string {
  return BUSINESS_DATE_FORMATTER.format(date);
}

function getBusinessHour(date: Date): number {
  return Number(BUSINESS_HOUR_FORMATTER.format(date));
}

export function DashboardHeader({
  locationName,
  summary,
  onOpenDailyReport,
}: DashboardHeaderProps) {
  const now = new Date();

  const { greeting, Icon } = getTimePresentation(getBusinessHour(now));

  const formattedDate = formatDate(now);

  return (
    <header className="w-full overflow-hidden rounded-2xl border border-secondary/10 bg-[#FCF6EB] shadow-sm">
      <div className="flex flex-col">
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-8 p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-sans text-sm text-secondary/70">
              <span className="inline-flex items-center gap-2">
                <Icon className="size-4 text-tertiary" strokeWidth={1.7} />

                <span className="capitalize">{formattedDate}</span>
              </span>

              <span className="hidden size-1 rounded-full bg-tertiary/60 sm:block" />

              <span>{locationName}</span>
            </div>

            <h1 className="mt-5 font-heading text-4xl leading-tight text-secondary ">
              {greeting}, Leonice
            </h1>

            <div className="mt-5">
              <span className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-tertiary-ink">
                Resumen de hoy
              </span>

              <p className="mt-2 max-w-xl font-sans text-sm leading-6 text-secondary/65">
                Tienes{" "}
                <strong className="font-semibold text-secondary">
                  {summary.todayAppointments}
                </strong>{" "}
                {summary.todayAppointments === 1
                  ? "cita programada"
                  : "citas programadas"}{" "}
                para hoy y{" "}
                <strong className="font-semibold text-secondary">
                  {summary.pendingConfirmations}
                </strong>{" "}
                pendientes por confirmar.
              </p>

              <button
                type="button"
                onClick={onOpenDailyReport}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full font-sans text-sm text-secondary underline decoration-tertiary underline-offset-4 transition-colors hover:text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                <ChartNoAxesColumn
                  className="size-4 text-tertiary"
                  strokeWidth={1.8}
                />
                Ver reporte de ayer
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
