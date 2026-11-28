"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { getBogotaDayKey } from "@/src/lib/date/bogota";
import { useMinuteClock } from "@/src/lib/date/use-minute-clock";
import { useCalendarRange } from "@/src/features/admin/hooks/use-calendar";
import { useCategories } from "@/src/features/admin/hooks/use-categories";
import { useReservation } from "@/src/features/admin/hooks/use-reservations";
import { useReservationActions } from "@/src/features/admin/hooks/use-reservation-actions";
import {
  useScheduleDay,
  useScheduleExceptions,
} from "@/src/features/admin/hooks/use-schedule";
import { useScheduleActions } from "@/src/features/admin/hooks/use-schedule-actions";

import { openBookingHref } from "../lib/booking-url";
import {
  addDays,
  addMonths,
  formatPeriodLabel,
  fromDateKey,
  getBusinessToday,
  getVisibleRange,
  toDateKey,
} from "../lib/calendar-dates";
import {
  buildCalendarFilters,
  isHiddenByDefault,
  matchesFilters,
} from "../lib/calendar-filters";
import { summarizeScheduleByDay } from "../lib/schedule-summary";
import type {
  CalendarReservation,
  CalendarViewMode,
} from "../types/calendar.types";
import type { CalendarScheduleDialog } from "../components/schedule/weekly-schedule-dialog";
import { CalendarView } from "./calendar-view";
import { useCalendarBooking } from "./use-calendar-booking";

const NO_RESERVATIONS: readonly CalendarReservation[] = [];

function parseViewMode(raw: string | null): CalendarViewMode {
  return raw === "week" ? "week" : "month";
}

export function CalendarContainer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [focusReservationId] = useState(() =>
    searchParams.get("reservationId"),
  );
  const initialDate =
    fromDateKey(searchParams.get("date") ?? "") ?? getBusinessToday();

  const [today, setToday] = useState(() => getBusinessToday());
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [cursor, setCursor] = useState(initialDate);
  const [viewMode, setViewMode] = useState<CalendarViewMode>(() =>
    parseViewMode(searchParams.get("view")),
  );
  const [activeFilterIds, setActiveFilterIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReservationId, setSelectedReservationId] = useState<
    string | null
  >(focusReservationId);
  const [hasFocused, setHasFocused] = useState(false);
  const [scheduleDialog, setScheduleDialog] =
    useState<CalendarScheduleDialog | null>(null);
  const [rescheduleReservationId] = useState(() =>
    searchParams.get("reschedule"),
  );

  // Una cita recién agendada desde el modal se muestra aunque ya se esté aquí.
  const justBooked = searchParams.get("nueva");
  const [shownBooking, setShownBooking] = useState(justBooked);
  if (justBooked && justBooked !== shownBooking) {
    setShownBooking(justBooked);
    const bookedDate = fromDateKey(searchParams.get("date") ?? "");
    if (bookedDate) {
      setSelectedDate(bookedDate);
      setCursor(bookedDate);
      setSelectedReservationId(justBooked);
      // Un filtro puesto antes podría esconder la cita nueva.
      setActiveFilterIds([]);
      setSearchQuery("");
    }
  }

  // Enlaces antiguos a `?new=true` siguen llevando al agendado.
  const opensNewReservation = searchParams.get("new") === "true";
  const presetClientId = searchParams.get("clientId");
  useEffect(() => {
    if (!opensNewReservation) return;
    router.replace(openBookingHref(pathname, "", { clientId: presetClientId }));
  }, [opensNewReservation, pathname, presetClientId, router]);

  const range = getVisibleRange(cursor, viewMode);
  const selectedKey = toDateKey(selectedDate);

  const calendarQuery = useCalendarRange(range);
  const categoriesQuery = useCategories();
  const exceptionsQuery = useScheduleExceptions(range);
  const scheduleDayQuery = useScheduleDay(selectedKey);
  const focusQuery = useReservation(focusReservationId);
  const reservationActions = useReservationActions();
  const scheduleActions = useScheduleActions();

  const syncUrl = useCallback(
    (date: Date, mode: CalendarViewMode, reservationId: string | null) => {
      const params = new URLSearchParams();
      params.set("date", toDateKey(date));
      if (mode !== "month") params.set("view", mode);
      if (reservationId) params.set("reservationId", reservationId);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router],
  );

  const nowMs = useMinuteClock();
  const focused = focusQuery.data;
  const focusedDate =
    focused && !hasFocused
      ? fromDateKey(getBogotaDayKey(new Date(focused.scheduledStart)))
      : null;

  if (focused && focusedDate) {
    setHasFocused(true);
    setSelectedDate(focusedDate);
    setCursor(focusedDate);
    setSelectedReservationId(focused.id);
  }

  const booking = useCalendarBooking({
    rescheduleReservationId,
    range,
    selectedKey,
    reservations: calendarQuery.data ?? NO_RESERVATIONS,
    onFocusDate: (date) => {
      setSelectedDate(date);
      setCursor(date);
      setSelectedReservationId(null);
    },
    onFinished: (date, reservationId) => {
      setSelectedDate(date);
      setCursor(date);
      setSelectedReservationId(reservationId);
      syncUrl(date, viewMode, reservationId);
    },
  });

  const availableFilters = useMemo(
    () => buildCalendarFilters(categoriesQuery.data ?? []),
    [categoriesQuery.data],
  );

  const reservationsByDate = useMemo(() => {
    const byDate: Record<string, CalendarReservation[]> = {};

    for (const reservation of calendarQuery.data ?? []) {
      if (!matchesFilters(reservation, activeFilterIds, searchQuery)) continue;
      (byDate[reservation.dateKey] ??= []).push(reservation);
    }

    return byDate;
  }, [calendarQuery.data, activeFilterIds, searchQuery]);

  const scheduleByDate = useMemo(
    () => summarizeScheduleByDay(exceptionsQuery.data ?? []),
    [exceptionsQuery.data],
  );

  const selectedDayReservations =
    reservationsByDate[selectedKey] ?? NO_RESERVATIONS;

  // Sin filtros de estado, canceladas y reprogramadas quedan aparte.
  const selectedDayHidden = activeFilterIds.some((id) =>
    id.startsWith("status:"),
  )
    ? NO_RESERVATIONS
    : (calendarQuery.data ?? NO_RESERVATIONS).filter(
        (reservation) =>
          reservation.dateKey === selectedKey &&
          isHiddenByDefault(reservation.status) &&
          matchesFilters(
            reservation,
            [`status:${reservation.status}`, ...activeFilterIds],
            searchQuery,
          ),
      );

  function selectDate(date: Date, reservationId: string | null = null) {
    setSelectedDate(date);
    setSelectedReservationId(reservationId);
    syncUrl(date, viewMode, reservationId);
  }

  function handleSelectDate(date: Date) {
    if (booking.booking) {
      setSelectedDate(date);
      booking.clearSlot();
    } else {
      selectDate(date);
    }

    // La tira semanal puede salir de lo que se está consultando.
    const key = toDateKey(date);
    const isOutside =
      viewMode === "month"
        ? date.getMonth() !== cursor.getMonth()
        : key < range.from || key > range.to;
    if (isOutside) {
      setCursor(date);
    }
  }

  function handleSelectReservation(reservationId: string | null) {
    setSelectedReservationId(reservationId);
    syncUrl(selectedDate, viewMode, reservationId);
  }

  function handleToday() {
    const now = getBusinessToday();
    setToday(now);
    setCursor(now);
    selectDate(now);
  }

  function handleStep(direction: 1 | -1) {
    setCursor((current) =>
      viewMode === "month"
        ? addMonths(current, direction)
        : addDays(current, direction * 7),
    );
  }

  function handleViewModeChange(mode: CalendarViewMode) {
    setViewMode(mode);
    setCursor(selectedDate);
    syncUrl(selectedDate, mode, selectedReservationId);
  }

  function handleToggleFilter(filterId: string) {
    setActiveFilterIds((current) =>
      current.includes(filterId)
        ? current.filter((id) => id !== filterId)
        : [...current, filterId],
    );
  }

  function handleClearFilters() {
    setActiveFilterIds([]);
    setSearchQuery("");
  }

  return (
    <CalendarView
      viewMode={viewMode}
      cursor={cursor}
      today={today}
      selectedDate={selectedDate}
      periodLabel={formatPeriodLabel(cursor, viewMode)}
      availableFilters={availableFilters}
      activeFilterIds={activeFilterIds}
      searchQuery={searchQuery}
      reservationsByDate={reservationsByDate}
      scheduleByDate={scheduleByDate}
      isLoading={calendarQuery.isLoading || calendarQuery.isPlaceholderData}
      isError={calendarQuery.isError}
      hasData={calendarQuery.data !== undefined}
      onCollapseMonth={() => setCursor(selectedDate)}
      onRetry={() => void calendarQuery.refetch()}
      selectedDayReservations={selectedDayReservations}
      selectedDayHidden={selectedDayHidden}
      selectedReservationId={selectedReservationId}
      todayKey={toDateKey(today)}
      nowMs={nowMs}
      scheduleDay={scheduleDayQuery.data ?? null}
      isScheduleDayLoading={scheduleDayQuery.isLoading}
      categories={categoriesQuery.data ?? []}
      scheduleDialog={scheduleDialog}
      reservationActions={reservationActions}
      scheduleActions={scheduleActions}
      onScheduleDialogChange={setScheduleDialog}
      onSelectDate={handleSelectDate}
      onSelectReservation={handleSelectReservation}
      onToday={handleToday}
      onPrevious={() => handleStep(-1)}
      onNext={() => handleStep(1)}
      onViewModeChange={handleViewModeChange}
      onToggleFilter={handleToggleFilter}
      onClearFilters={handleClearFilters}
      onSearchChange={setSearchQuery}
      onViewClient={(clientId) => router.push(`/admin/clients/${clientId}`)}
      booking={booking}
      onCreateReservation={() =>
        router.push(openBookingHref(pathname, searchParams.toString()), {
          scroll: false,
        })
      }
      onReschedule={(reservationId) => {
        booking.startReschedule(reservationId);
        setSelectedReservationId(null);
      }}
    />
  );
}
