"use client";

import {
  useDeferredValue,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { getBogotaDayKey } from "@/src/lib/date/bogota";
import { useBookingActions } from "@/src/features/admin/hooks/use-booking-actions";
import { useCategories } from "@/src/features/admin/hooks/use-categories";
import { useClient, useClients } from "@/src/features/admin/hooks/use-clients";
import { useAvailabilityCalendar } from "@/src/features/admin/hooks/use-reservations";
import { useTreatments } from "@/src/features/admin/hooks/use-treatments";

import { toAgreedPrices, toBookingService } from "../lib/booking";
import type { BookingClient } from "../types/calendar.types";
import {
  BOOKING_CLIENT_PARAM,
  BOOKING_STEP_PARAM,
  closeBookingHref,
  openBookingHref,
} from "../lib/booking-url";
import {
  EMPTY_DRAFT,
  availabilityWindow,
  missingFor,
  nextStep,
  parseStep,
  previousStep,
  resolveStep,
  windowPageOf,
  wizardReducer,
  type WizardAction,
  type WizardDraft,
  type WizardStep,
} from "../lib/booking-wizard";
import { getBusinessToday } from "../lib/calendar-dates";

const CLIENT_SEARCH_MIN_LENGTH = 2;

export function useBookingWizard(openedInApp: boolean) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [presetClientId, setPresetClientId] = useState(() =>
    searchParams.get(BOOKING_CLIENT_PARAM),
  );
  const [today] = useState(() => getBusinessToday());
  const [draft, dispatch] = useReducer(wizardReducer, EMPTY_DRAFT);
  const [hasAppliedPreset, setHasAppliedPreset] = useState(false);
  const [isEditingFromReview, setIsEditingFromReview] = useState(false);
  const [clientQuery, setClientQuery] = useState("");
  const [page, setPage] = useState(0);
  const [created, setCreated] = useState<{
    summary: string;
    href: string;
    client: BookingClient;
  } | null>(null);
  const [isRebooking, setIsRebooking] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const presetQuery = useClient(presetClientId ?? "");
  const preset = presetClientId ? presetQuery.data : undefined;
  if (preset && !hasAppliedPreset) {
    setHasAppliedPreset(true);
    dispatch({
      type: "pickClient",
      client: {
        id: preset.id,
        name: preset.name,
        phone: preset.phone,
        missingBirthDate: preset.birthDate === null,
      },
    });
  }

  const defaultStep: WizardStep =
    preset && preset.birthDate !== null ? "servicio" : "cliente";
  const requestedStep = parseStep(searchParams.get(BOOKING_STEP_PARAM));
  const step = resolveStep(requestedStep ?? defaultStep, draft);

  const deferredQuery = useDeferredValue(clientQuery.trim());
  const isLongEnough = deferredQuery.length >= CLIENT_SEARCH_MIN_LENGTH;
  const clientsQuery = useClients(
    { q: deferredQuery, pageSize: 5 },
    { enabled: isLongEnough },
  );
  const categoriesQuery = useCategories();
  const treatmentsQuery = useTreatments();
  const categories = categoriesQuery.data ?? [];
  const treatments = treatmentsQuery.data ?? [];

  const services = draft.selection.flatMap((treatmentId) => {
    const treatment = treatments.find((t) => t.id === treatmentId);
    if (!treatment) return [];
    const category = categories.find((c) => c.id === treatment.categoryId);
    return [toBookingService(treatment, category?.name ?? "")];
  });

  // Fuera del paso del día, la ventana es la que contiene el día elegido.
  const visiblePage =
    step !== "dia" && draft.dayKey ? windowPageOf(today, draft.dayKey) : page;
  const treatmentIds = draft.selection;
  const availabilityQuery = useAvailabilityCalendar(
    treatmentIds.length > 0
      ? {
          treatmentIds: treatmentIds.join(","),
          ...availabilityWindow(today, visiblePage),
          purpose: "CREATE",
        }
      : null,
  );
  const days = availabilityQuery.data?.days ?? [];
  const selectedDay = days.find((day) => day.date === draft.dayKey) ?? null;
  const isAvailabilityLoading =
    availabilityQuery.isLoading || availabilityQuery.isPlaceholderData;

  const bookingActions = useBookingActions();
  const slotTaken =
    step === "revisar" &&
    !bookingActions.isSubmitting &&
    !availabilityQuery.isFetching &&
    availabilityQuery.isSuccess &&
    !selectedDay?.slots.some((slot) => slot.iso === draft.slotIso);

  const search = searchParams.toString();
  const hrefFor = (target: WizardStep) =>
    openBookingHref(pathname, search, {
      step: target,
      clientId: presetClientId,
    });

  // Tras recargar, la dirección puede pedir un paso aún incompleto: se corrige
  // para que la pantalla no salte sola al ir completando datos.
  const isPresetLoading = Boolean(presetClientId) && presetQuery.isLoading;
  const staleHref =
    requestedStep && requestedStep !== step && !isPresetLoading
      ? hrefFor(step)
      : null;
  useEffect(() => {
    if (staleHref) router.replace(staleHref, { scroll: false });
  }, [staleHref, router]);

  // Pasos que quedaron atrás en el historial del navegador.
  const trail = useRef<WizardStep[]>([]);
  useEffect(() => {
    const onPopState = () => {
      trail.current.pop();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const goTo = (target: WizardStep) => {
    trail.current.push(step);
    setHasFailed(false);
    router.push(hrefFor(target), { scroll: false });
  };

  /** Aplica la elección y avanza; al corregir desde el resumen, vuelve a él. */
  const advance = (...actions: WizardAction[]) => {
    actions.forEach(dispatch);
    const next: WizardDraft = actions.reduce(wizardReducer, draft);
    if (missingFor(step, next) !== null) return;
    if (isEditingFromReview) {
      const target = resolveStep("revisar", next);
      if (target === "revisar") setIsEditingFromReview(false);
      goTo(target);
      return;
    }
    goTo(nextStep(step));
  };

  const change = (target: WizardStep) => {
    setIsEditingFromReview(true);
    goTo(target);
  };

  const previous = previousStep(step);
  const back = previous
    ? () => {
        if (trail.current.at(-1) === previous) router.back();
        else router.replace(hrefFor(previous), { scroll: false });
      }
    : null;

  const submit = async () => {
    if (!draft.slotIso || missingFor("revisar", draft) || slotTaken) return;
    setHasFailed(false);
    const client = draft.picked
      ? {
          phone: draft.picked.phone,
          ...(draft.picked.missingBirthDate && { birthDate: draft.birthDate }),
        }
      : {
          phone: draft.phone,
          name: draft.name.trim(),
          birthDate: draft.birthDate,
        };
    const result = await bookingActions.create({
      treatmentIds: services.map((service) => service.treatmentId),
      scheduledStart: draft.slotIso,
      agreedPrices: toAgreedPrices(draft.prices),
      client,
    });
    if (!result) {
      setHasFailed(true);
      return;
    }
    const first = result.reservations[0];
    const startsAt = first?.scheduledStart ?? draft.slotIso;
    const params = new URLSearchParams({
      date: getBogotaDayKey(new Date(startsAt)),
    });
    if (first) {
      params.set("reservationId", first.id);
      // La agenda ya puede estar abierta detrás: esto le pide ir a la cita.
      params.set("nueva", first.id);
    }
    setCreated({
      summary: result.summary,
      href: `/admin/calendar?${params.toString()}`,
      // La fecha de nacimiento ya quedó guardada: la siguiente cita no la pide.
      client: draft.picked
        ? { ...draft.picked, missingBirthDate: false }
        : { id: null, name: draft.name.trim(), phone: draft.phone },
    });
  };

  /**
   * Cierra quitando del historial lo que el agendado agregó, para que "atrás"
   * no lo vuelva a abrir. `then` navega después a otra parte.
   */
  const leave = (then?: string) => {
    const go = () => then && router.push(then);
    if (!openedInApp) {
      if (then) router.replace(then);
      else
        router.replace(closeBookingHref(pathname, search), { scroll: false });
      return;
    }
    window.addEventListener("popstate", () => setTimeout(go), { once: true });
    window.history.go(-(trail.current.length + 1));
  };

  const clearClient = () => {
    setPresetClientId(null);
    setIsRebooking(false);
    dispatch({ type: "clearClient" });
  };

  /** Vuelve a la primera entrada del agendado: así "atrás" no recorre la cita ya creada. */
  const rewind = (then: () => void) => {
    const pushed = trail.current.length;
    if (pushed === 0) return then();
    window.addEventListener(
      "popstate",
      () =>
        setTimeout(() => {
          trail.current = [];
          then();
        }),
      { once: true },
    );
    window.history.go(-pushed);
  };

  const startOver = () => {
    dispatch({ type: "reset" });
    setClientQuery("");
    setPage(0);
    setIsEditingFromReview(false);
    setCreated(null);
  };

  const restart = () =>
    rewind(() => {
      startOver();
      setPresetClientId(null);
      setIsRebooking(false);
      router.replace(openBookingHref(pathname, search), { scroll: false });
    });

  /** Otra cita para la misma persona: conserva a quién y empieza en el servicio. */
  const bookAgain = () => {
    if (!created) return;
    const { client } = created;
    rewind(() => {
      startOver();
      setIsRebooking(true);
      dispatch({ type: "pickClient", client });
      router.replace(hrefFor("servicio"), { scroll: false });
    });
  };

  return {
    today,
    draft,
    dispatch,
    step,
    isPresetLoading,
    // La persona que ya venía elegida (desde su ficha o de la cita anterior) no cuenta como algo escrito.
    hasData:
      draft.isNewClient ||
      draft.birthDate !== "" ||
      draft.selection.length > 0 ||
      (draft.picked !== null && !presetClientId && !isRebooking),
    clearClient,
    leave,
    clientSearch: {
      query: clientQuery,
      results: clientsQuery.data?.data ?? [],
      isSearching:
        clientsQuery.isFetching || deferredQuery !== clientQuery.trim(),
      isError: clientsQuery.isError,
      isLongEnough,
      onQueryChange: setClientQuery,
      onRetry: () => void clientsQuery.refetch(),
    },
    categories,
    treatments,
    services,
    isCatalogLoading: categoriesQuery.isLoading || treatmentsQuery.isLoading,
    isCatalogError: categoriesQuery.isError || treatmentsQuery.isError,
    retryCatalog: () => {
      void categoriesQuery.refetch();
      void treatmentsQuery.refetch();
    },
    days,
    selectedDay,
    isAvailabilityLoading,
    isAvailabilityError: availabilityQuery.isError,
    retryAvailability: () => void availabilityQuery.refetch(),
    showEarlier: page > 0 ? () => setPage(page - 1) : null,
    showLater: days.some((day) => day.reason !== "OUT_OF_RANGE")
      ? () => setPage(page + 1)
      : null,
    slotTaken,
    hasFailed,
    isSubmitting: bookingActions.isSubmitting,
    created,
    advance,
    goTo,
    change,
    back,
    submit,
    restart,
    bookAgain,
  };
}
