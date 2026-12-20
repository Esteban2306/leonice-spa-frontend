import { describe, expect, it } from "vitest";

import { promptStatusProblems } from "./prompt-status";

const status = (droppedKeys: string[], clippedKeys: string[]) => ({
  externalData: {
    total: 21,
    maxVariables: 20,
    maxValueChars: 500,
    droppedKeys,
    clippedKeys,
  },
});

describe("promptStatusProblems", () => {
  it("no informa nada sin estado o sin recortes", () => {
    expect(promptStatusProblems(undefined)).toEqual([]);
    expect(promptStatusProblems(null)).toEqual([]);
    expect(promptStatusProblems(status([], []))).toEqual([]);
  });

  it("nombra lo que no llega y lo que llega cortado", () => {
    expect(
      promptStatusProblems(status(["negocio.plazo"], ["negocio.pagos"])),
    ).toEqual([
      "No le llegan (solo caben 20): negocio.plazo.",
      "Le llegan cortados (más de 500 caracteres): negocio.pagos.",
    ]);
  });
});
