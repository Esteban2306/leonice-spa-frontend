import { describe, expect, it } from "vitest";

import {
  ADMIN_NAVIGATION,
  BUSINESS_HREF,
  BUSINESS_SECTIONS,
  isActiveAdminRoute,
} from "./admin-navigation";

describe("menú del panel", () => {
  it("tiene seis grupos", () => {
    expect(ADMIN_NAVIGATION.map((item) => item.name)).toEqual([
      "Inicio",
      "Agenda",
      "Clientes",
      "Pedidos",
      "Mensajes",
      "Mi negocio",
    ]);
  });

  it("marca Mi negocio en cualquiera de sus secciones", () => {
    for (const { href } of BUSINESS_SECTIONS) {
      expect(isActiveAdminRoute(`${href}/detalle`, BUSINESS_HREF)).toBe(true);
    }
    expect(isActiveAdminRoute("/admin/clients", BUSINESS_HREF)).toBe(false);
    expect(isActiveAdminRoute("/admin/whatsapp/business", BUSINESS_HREF)).toBe(
      false,
    );
  });

  it("Pedidos ya no es parte de Mi negocio y tiene su propia marca", () => {
    expect(BUSINESS_SECTIONS.map((section) => section.name)).not.toContain("Pedidos");
    expect(isActiveAdminRoute("/admin/orders", BUSINESS_HREF)).toBe(false);
    expect(isActiveAdminRoute("/admin/orders", "/admin/orders")).toBe(true);
  });

  it("Inicio solo se marca en el inicio", () => {
    expect(isActiveAdminRoute("/admin", "/admin")).toBe(true);
    expect(isActiveAdminRoute("/admin/calendar", "/admin")).toBe(false);
  });
});
