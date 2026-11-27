import { describe, expect, it } from "vitest";

import { closeBookingHref, openBookingHref } from "./booking-url";

describe("dirección del agendado", () => {
  it("se abre sobre la página actual sin perder lo que ya tenía", () => {
    expect(openBookingHref("/admin/calendar", "date=2026-11-28")).toBe(
      "/admin/calendar?date=2026-11-28&agendar=1",
    );
  });

  it("recuerda el paso y la persona, y al cerrar los quita", () => {
    const open = openBookingHref("/admin", "view=confirmed", {
      clientId: "c1",
      step: "hora",
    });
    expect(open).toBe(
      "/admin?view=confirmed&agendar=1&paso=hora&agendarCliente=c1",
    );
    expect(closeBookingHref("/admin", open.split("?")[1])).toBe(
      "/admin?view=confirmed",
    );
  });

  it("al reiniciar olvida el paso y la persona anteriores", () => {
    expect(
      openBookingHref("/admin", "agendar=1&paso=hora&agendarCliente=c1"),
    ).toBe("/admin?agendar=1");
  });
});
