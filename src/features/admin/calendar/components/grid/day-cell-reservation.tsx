import { Ghost } from "lucide-react";

import type { ReservationStatus } from "@/src/features/admin/types/enums";

import type { CalendarReservation } from "../../types/calendar.types";

interface DayCellReservationProps {
  reservation: CalendarReservation;
  isOnSelectedDay: boolean;
}

const ACCENT: Partial<Record<ReservationStatus, string>> = {
  PENDIENTE_DEPOSITO: "border-amber-500",
  CITA_EN_CURSO: "border-green-600",
  COMPLETADA: "border-green-800",
  NO_SHOW: "border-red-500",
  CANCELADA: "border-red-300",
};

export function DayCellReservation({
  reservation,
  isOnSelectedDay,
}: DayCellReservationProps) {
  const accent = ACCENT[reservation.status] ?? "border-tertiary";
  const isCancelled = reservation.status === "CANCELADA";

  return (
    <span
      title={
        reservation.isGhost
          ? "Falta comprobante: hay una clienta interesada que aún no paga para apartar esta cita."
          : undefined
      }
      className={`block w-full truncate rounded-md border-l-2 px-1.5 py-1 font-sans text-[11px] leading-tight ${accent} ${
        isOnSelectedDay
          ? "bg-primary/10 text-primary"
          : "bg-quaternary/30 text-secondary"
      } ${isCancelled ? "line-through opacity-60" : ""} ${reservation.isGhost ? "opacity-50" : ""}`}
    >
      {reservation.isGhost && (
        <Ghost
          className="mr-0.5 inline size-3 align-[-1px]"
          aria-label="Falta comprobante"
        />
      )}
      <span className="font-medium">{reservation.start}</span>{" "}
      {reservation.treatmentName}
    </span>
  );
}
