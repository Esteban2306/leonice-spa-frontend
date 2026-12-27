import { describe, expect, it } from "vitest";

import { summarizeVerification } from "./deposit-verification";

const base = {
  reasonCodes: [],
  readAmount: null,
  readDestination: null,
  readReference: null,
  readDate: null,
};

describe("summarizeVerification", () => {
  it("sin verificación no muestra nada", () => {
    expect(summarizeVerification(null)).toBeNull();
    expect(summarizeVerification({ ...base, status: "ABSENT" })).toBeNull();
  });

  it("verificado muestra lo leído", () => {
    const s = summarizeVerification({
      ...base,
      status: "VERIFIED",
      readAmount: 30000,
      readReference: "R1",
    });
    expect(s?.tone).toBe("ok");
    expect(s?.details.join(" ")).toContain("R1");
  });

  it("a revisar traduce los motivos y no filtra códigos internos", () => {
    const s = summarizeVerification({
      ...base,
      status: "NEEDS_REVIEW",
      reasonCodes: ["AMOUNT_GTE_FAILED", "OTHER_INTERNAL"],
    });
    expect(s?.tone).toBe("warn");
    expect(s?.details).toEqual(["El monto es menor al anticipo mínimo."]);
  });

  it("sin verificar pide revisión manual", () => {
    expect(summarizeVerification({ ...base, status: "UNVERIFIED" })?.tone).toBe("neutral");
  });
});
