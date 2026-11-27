import { describe, expect, it } from "vitest";

import type { Treatment } from "@/src/features/admin/types/treatments.types";

import { searchTreatments } from "./booking";

const treatment = (id: string, name: string, categoryId: string) =>
  ({ id, name, categoryId }) as Treatment;

const treatments = [
  treatment("1", "Terapia de reconstrucción", "capilar"),
  treatment("2", "Manicure tradicional", "unas"),
  treatment("3", "Color completo", "capilar"),
];
const categories = [
  { id: "capilar", name: "Spa Capilar" },
  { id: "unas", name: "Uñas" },
];
const ids = (query: string) =>
  searchTreatments(treatments, categories, query).map((t) => t.id);

describe("buscador de servicios", () => {
  it("no distingue tildes ni mayúsculas", () => {
    expect(ids("RECONSTRUCCION")).toEqual(["1"]);
  });

  it("encuentra por categoría y por varias palabras", () => {
    expect(ids("unas")).toEqual(["2"]);
    expect(ids("color capilar")).toEqual(["3"]);
  });

  it("devuelve vacío cuando no hay coincidencias", () => {
    expect(ids("masaje")).toEqual([]);
  });
});
