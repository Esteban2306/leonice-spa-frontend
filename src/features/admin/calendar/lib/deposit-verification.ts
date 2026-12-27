import type { DepositVerification } from "@/src/features/admin/types/calendar.types";

export type VerificationTone = "ok" | "warn" | "neutral";

export interface VerificationSummary {
  tone: VerificationTone;
  title: string;
  details: string[];
}

const REASON_LABELS: Record<string, string> = {
  AMOUNT_GTE_FAILED: "El monto es menor al anticipo mínimo.",
  DESTINATION_WITHIN_FAILED: "La cuenta de destino no coincide con la del negocio.",
  DATE_WITHIN_DAYS_FAILED: "La fecha del comprobante es muy antigua.",
};

const copFormat = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

function readDetails(v: DepositVerification): string[] {
  const out: string[] = [];
  if (v.readAmount !== null) out.push(`Monto leído: ${copFormat.format(v.readAmount)}`);
  if (v.readDestination) out.push(`Destino: ${v.readDestination}`);
  if (v.readReference) out.push(`Referencia: ${v.readReference}`);
  if (v.readDate) out.push(`Fecha: ${v.readDate}`);
  return out;
}

/** Texto para la persona que revisa el comprobante. Nunca muestra códigos internos. */
export function summarizeVerification(
  v: DepositVerification | null | undefined,
): VerificationSummary | null {
  if (!v) return null;
  const read = readDetails(v);
  const reasons = v.reasonCodes
    .map((code) => REASON_LABELS[code])
    .filter((label): label is string => Boolean(label));

  switch (v.status) {
    case "VERIFIED":
      return { tone: "ok", title: "Verificado por el asistente", details: read };
    case "NEEDS_REVIEW":
      return {
        tone: "warn",
        title: "Revísalo con cuidado",
        details: [...reasons, ...read],
      };
    case "UNVERIFIED":
      return {
        tone: "neutral",
        title: "No se pudo verificar automáticamente",
        details: ["Revisa el comprobante a mano."],
      };
    case "INVALID_PASSPORT":
      return {
        tone: "neutral",
        title: "Verificación no confiable",
        details: ["Revisa el comprobante a mano."],
      };
    default:
      return null;
  }
}
