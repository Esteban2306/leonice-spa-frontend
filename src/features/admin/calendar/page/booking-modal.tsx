"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { BOOKING_PARAM } from "../lib/booking-url";
import { BookingWizard } from "./booking-wizard";

/** Se monta de cero cada vez que se abre, así no arrastra la cita anterior. */
export function BookingModal() {
  const isOpen = useSearchParams().has(BOOKING_PARAM);
  // Falso solo cuando la página se cargó con el modal ya abierto (enlace o recarga).
  const [openedInApp, setOpenedInApp] = useState(false);
  if (!isOpen && !openedInApp) setOpenedInApp(true);

  return isOpen ? <BookingWizard openedInApp={openedInApp} /> : null;
}
